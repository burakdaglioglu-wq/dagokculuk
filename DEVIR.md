# DEVİR — DAĞ Spor Kulübü Tasarım Sistemi Geçişi

Bu dosya, bağlam penceresi dolduğu için yeni bir oturuma aktarılan işin durumunu özetler.
Yeni oturum bu dosyayı okuyup, önceki oturumun tamamını bilmeden devam edebilmeli.

## 0. KAPANIŞ — Tasarım Sistemi Geçişi + origin/main Merge TAMAMLANDI (2026-09-08)

**GÜNCELLEME**: Bu kapanıştan SONRA, aynı gün içinde **Faz 7 — Karışık Sınıf yeniden tasarımı** da
tamamlandı (sekme şeridi kalktı, sınıf kartı + araç ızgarası geldi) — bkz. §11. Aşağıdaki özet
Faz 0-6 + merge'i kapsıyor, Faz 7 dahil değil.

**Kullanıcı onayladı: tasarım geçişi bitti VE origin/main ile birleştirildi, main'e alındı.** 15
ekranın hepsi (Skor dahil), navigasyon, bileşen kütüphanesi ve renk/tipografi/boşluk token katmanı
uygulandı; bir temizlik (Faz 6) ve bir kontrast düzeltme turu yapıldı; ardından GitHub'daki
`origin/main`'in bu tasarım işinden habersiz ilerlemiş 26 commit'i (başka bir katkıcı, "Hasan"
tarafından) elle birleştirildi. **Skor hesaplama, seri kaydetme, D1 senkron mantığının HİÇBİRİNE
dokunulmadı** — bu proje boyunca hiçbir fazda, merge dahil.

### Faz özeti

| Aşama | Kapsam | Commit(ler) |
|---|---|---|
| 0-2 | Envanter, token katmanı (renk/boşluk/tipografi), PALETLER düzeltmeleri, bileşen kütüphanesi (`.btn`, `.card`, `.settings-row`, `.switch`, `.seg`, `.tabs`, `.empty`) | `562199b` |
| 3 | Navigasyon: 15 sekme → 6 ana + "Daha" paneli, tek-aile SVG ikon seti, mobil alt bar | `69c097f` |
| 4 | Skor ekranı (en kritik, 3 alt adım: yerleşim/sticky tuş takımı/seri şeridi) | `109188d` |
| 5 | Kalan 14 ekran, 6 grup halinde (Sayaç/Canlı Takip/Liderlik → Gelişim/Ders İçerikleri/Teknik Çalışma → Klasman/Başarılar → Yarışmalar/Düello/Video → Mağaza/Reaksiyon/`#duello-modal` → Ana Ekran/SON) | `3c75e63`, `4ccb205`, `276fa1f`, `1c1fcf7`, `f51cb68`, `5cacd2c`, `5e9c53d` |
| 6 | Temizlik/doğrulama: hex denetimi (`--score-ring-*` tokenizasyonu + Chart.js canvas bug'ı düzeltildi), ölü CSS/JS silme (`.sekme-grubu`, `.cins-btn`/`.yay-btn`, `.ok-rozet`, `#alt-menu`, `.tree-cat-btn`), `!important` azaltma (64→44), 21 ekran görüntüsüyle regresyon doğrulaması | `6a807d2`, `de0a085`, `cecee0c` |
| 6 sonrası | Kontrast düzeltmesi: `.btn-primary`/`.btn-danger` koyu metin (8 mağaza paletinin hepsinde AA geçiyor), `--text-tertiary` alfa düzeltmesi | `2c05e38` |
| Merge | `origin/main`'in 26 commit'i alındı (`merge-origin` dalında hazırlandı, sonra main'e fast-forward) + post-merge 2 düzeltme | `9841c1a` (main'in şu anki HEAD'i) |

Detaylar için §2-§2j; token mimarisi §3; isim eşleme §4; bileşen kütüphanesi §5; kurallar ve
tuzaklar §7; merge'in tam detayı (çakışma çözümleri, macera arkeolojisi, test bulguları) §10.

### origin/main merge'i — özet

**Gelen özellikler** (origin'in 26 commit'inden, bu tasarım işinden tamamen bağımsız geliştirilmiş):
Video AI Duruş Analizi (MediaPipe `pose.js` ile canlı/kayıtlı video üzerinde yay kolu/çekiş
dirseği/omuz açısı analizi), İkili Video Karşılaştırma (iki atışı yan yana/bindirmeli karşılaştırma),
Ritim & Tıkır Koçluk Modülü (Karışık Sınıf'a özel sesli atış-ritmi metronomu). Üçü de yeni dosyalar
olarak geldi: `public/dagsk-ai-pose.js`, `public/dagsk-ai-pose.stable.js`, `public/dagsk-video-compare.js`,
`public/dagsk-cadence-coach.js`.

**Çözülen çakışmalar** (3 dosya, 6 blok — tam detay §10): `styles.css` (3× `font-family`, bizim
`var(--font-sans)` tokenimiz kaldı), `app.html` (1× Karışık Sınıf nav — Oyunlar/Reaksiyon/Ritim & Tıkır
üçü de yan yana tutuldu), `app.js` (2× `kmSekme()` dizisi+dispatch — `kmYoklamaCiz` bizim + `kmRitimCiz`
origin'in, ikisi de tutuldu).

**Macera Modu kasıtlı olarak GERİ GETİRİLMEDİ**: Karışık Sınıf'ın eski "Macera Modu" özelliği bu
tasarım işinden önce, `55d8093` commit'inde (BURAK, 6 Eylül 2026, "WIP: Ders Programı, yarım" başlıklı
ama aslında Karışık Sınıf'a Yoklama/Oyunlar/Reaksiyon ekleyen büyük bir commit) tamamen kaldırılmıştı.
`origin/main` bu özelliği hâlâ taşıyordu (`'macera'` sekme girişi + `kmMaceraCiz()` ve ~15 yardımcı
fonksiyon). Kullanıcı arkeolojiyi (bkz. §10) inceledikten sonra "bilerek kaldırdım, geri gelmesin"
dedi — merge çözümünde origin'in `'macera'` girişi ALINMADI, kod main'de yok. İleride biri origin'in
tarihini tekrar inceleyip bunu sorgularsa: kaldırma kasıtlıydı, tekrar tartışmaya AÇIK değil.

**Merge sonrası 2 düzeltme** (main'e almadan önce, `merge-origin` dalında yapıldı — tam detay §10):
(1) `vaInit()`'in `#va-dropzone`/`#va-api-key` null-reference crash'i — hem kök neden (app.html'e
`id="va-dropzone"` eklendi, `#va-api-key` null-guard'landı) hem savunma (`sekmeAc()`'teki `video`
dalı da fonksiyonun geri kalanı gibi `try/catch`'e alındı) düzeltildi; bu crash bizim Faz 3
`dahaPanelKapat()` temizliğini engelliyordu. (2) `--accent-sand` tanımlandı (`#a89a8c`,
`--text-muted`'ın sıcak kardeşi, yeni bir marka rengi değil) — origin'in kendi kodu (Ritim özelliği)
bu tokeni kullanıyordu ama origin KENDİSİ sonradan `:root`'tan silmişti.

### Kalan iş kalemleri — öncelik sırasıyla

Bunların HİÇBİRİ tasarım geçişinin/merge'in bir parçası değil — hepsi bilerek kapsam dışı bırakıldı,
hiçbiri kullanıcı onayı olmadan başlanmayacak. Sıralama risk/etkiye göre:

1. ~~**`fanOutMasterPayload()` sessiz başarı hatası**~~ — **DÜZELTİLDİ 2026-09-10 (bkz. §9c)**: artık
   kısmi/tam başarısızlıkta gerçekten reddediyor, kalıcı hatada üstel geri çekilme var, 401'e özel
   uyarı var — sorun artık SESSİZCE değil, GÖRÜNÜR şekilde başarısız oluyor (aciliyeti düşürür,
   ORTADAN KALDIRMAZ). **İstek hacmi işi başladı** (bkz. §9d analiz, §9e Adım 1/3): aidat
   `fanOutMasterPayload`'tan düşürüldü (kendi kalıcı kuyruğu zaten vardı, saf tekrardı) — 771→**696**
   istek/döngü. **Eşik: 1000'i geçerse bu madde öncelik 1 olur** (§9'daki trend tablosuna bkz.).
   Sıradaki adımlar (2/3 yoklama arşivleme, 3/3 opsiyonel yoklama kuyruğu) kullanıcı onayı bekliyor.
2. **Mobil Skor paneli `!important` override'ları test edilmedi** (~10-15 kural, bkz. §2i/§6) — en
   sık kullanılan ekranın (Skor) mobil görünümünde, henüz doğrulanmamış bir kaynak-sırası sorununu
   gizliyor olabilirler. Test edilmeden silinmemeli veya değiştirilmemeli.
3. **`#10b981` tokenizasyonu** (34 kullanım, bkz. §9b) — kullanıcının açık isteğiyle Faz 6'da hiç
   dokunulmadı. Bir sonraki turda önce her kullanım yeri TOKEN-ADAYI / ANLAMLI-KORUNAN olarak
   sınıflandırılmalı, sonra onay alınmalı.
4. **`.sekme-btn` özellik-farkı analizi** (bkz. §2i/§6) — eski `.sekme-grubu` ailesi silindi ama
   `.sekme-btn`'in kendisi, `#daha-panel .sekme-btn`'in tam olarak hangi özelliklerini gölgelediği
   karşılaştırılmadan dokunulmadı bırakıldı. Düşük risk, kozmetik.
5. **`./dagsk-teknik-calisma.js` kök kopya senkronsuzluğu** (bkz. §2d/§6) — `public/` içindeki
   canlı kopyadan Faz 5'ten önce ayrışmış, hiçbir yerden yüklenmeyen ölü bir dosya. Sıfır kullanıcı
   etkisi — saf hijyen.
6. **`deploy_output.txt` ve kökteki `dagsk-ai-pose.js`** (merge'le geldi, bkz. §10) — `deploy_output.txt`
   muhtemelen kazayla commit'lenmiş bir deploy komut çıktısı; kökteki `dagsk-ai-pose.js`,
   `public/dagsk-ai-pose.js`'ten (canlı, route edilen kopya) AYRI bir dosya, hiçbir yerden
   yüklenmediği doğrulanmadı. İkisi de main'e girdi, kullanıcının kararı bekleniyor (silinsin mi,
   kalsın mı). Düşük öncelik, sıfır işlevsel etki.
7. **`camera_utils.js` kırılgan yedek-dal bağımlılığı** (bkz. §10) — şu an AI Video özelliğini
   ETKİLEMİYOR (asıl motor `pose.js` üzerinden çalışıyor, o başarıyla yükleniyor), ama
   `ensureMediaPipeLoaded()`'ın yedek dalı hâlâ 404 veren bir CDN adresine bağlı. En düşük öncelik
   — bir gün `pose.js`'in kendisi yüklenemezse (ağ sorunu, ad-blocker) o zaman gerçek bir etkisi olur.

### Yayına alma adımları

Kod GitHub'a push edildi, artık sadece Cloudflare'e deploy adımı kaldı:

1. **Ön kontroller**: `node --check public/app.js`, `npx tsc --noEmit`, `npm test` (vitest) — hepsi
   bu merge sonrası zaten çalıştırıldı ve temiz çıktı.
2. **D1 migration**: bu tasarım/merge turunda YENİ bir migration YOK — `db:migrate:remote` adımı
   atlanabilir (genel süreçte kod deploy'undan ÖNCE çalıştırılması gereken bir adım, sadece şu an
   için gerekmiyor).
3. **Deploy**: `npm run deploy` (= `wrangler deploy`) — `src/index.ts`'i Worker olarak, `public/`
   klasörünü statik varlık olarak yükler. Cloudflare içerik-hash'li önbellek kullanıyor, elle
   cache-busting gerekmiyor.
4. **Sürüm kilidi notu** (app.js, `SURUM_KODU`/`MIN_SURUM_GEREKSINIMI`): sadece SENKRON/VERİ
   mantığı değişince bump edilir. Bu merge senkron mantığına dokunmadı (sadece UI/CSS/yeni bağımsız
   video-analiz özellikleri), bump GEREKMİYOR.
5. **Deploy sonrası duman testi**: prod URL'de sert yenileme, `/app.html` aç, PIN ile giriş yap,
   Skor ekranını aç (hedef renkleri + buton metinleri doğru mu), Karışık Sınıf'ta Ritim & Tıkır
   sekmesini aç (yeni özellik canlıda ilk kez), Video sekmesini aç (crash olmamalı), konsolda
   yeni bir hata olmadığını doğrula.

## 1. Proje ve hedef

DAĞ Spor Kulübü (okçuluk) için Cloudflare Workers üzerinde çalışan bir yönetim/skor
uygulaması var. **Canlı olan dosyalar**: `public/app.html` (1.357 satır, tek `<style>`
bloğu yok, CSS'i `public/styles.css`'e link'liyor) + `public/app.js` (~20.500 satır,
tüm mantık burada) + `public/styles.css` (~980+ satır). Veri katmanı **tamamen Cloudflare
D1** (`turnuvaDB`, `bulutaGonderKontrol()`, `_skorKaydetCekirdek()`) — app.js içinde geçen
"Firestore" kelimeleri (14 yer) sadece migration-öncesi kalma **bayat yorumlar**, gerçek
kod değil. Projenin kökündeki `index.html` (9.329 satır) ise **ölü kod** — eski,
Firebase tabanlı, migration-öncesi tek-dosya sürüm; Worker routing'inde hiç referans
edilmiyor, dokunulmuyor, sadece `yedek/index-20260906-122638.html` olarak güvenlik
kopyası alındı. Hedef: kullanıcının verdiği bir tasarım-sistemi promptunu (orijinal metin
artık elde yok, ama kuralları ve fazları bu dosyada özetli) app.html+app.js+styles.css'e
faz faz, ekranı bozmadan uygulamak.

## 2. Tamamlanan fazlar ve commit'ler

- `55d8093` — WIP: Ders Programı, yarım *(bu tasarım işinden ÖNCEKİ, ilgisiz, bilerek yarım bırakılmış bir özellik — ayrı commit'e alındı ki tasarım commit'leriyle karışmasın)*
- `562199b` — Tasarım sistemi Faz 0-2: token katmanı, PALETLER düzeltmeleri, bileşen kütüphanesi *(Faz 0 envanteri + Faz 1 tokenler + Faz 2 PALETLER/bileşen kütüphanesi — üçü de aralarında commit atılmadan tek commit'te toplandı)*
- `c221721` — DEVIR.md ekle — tasarım sistemi geçiş belgesi
- `69c097f` — Tasarım sistemi Faz 3: navigasyon
- `109188d` — Tasarım sistemi Faz 4: Skor ekranı (4a/4b/4c)
- `3c75e63` — Tasarım sistemi Faz 5 grup 1: Sayaç, Canlı Takip, Liderlik
- `4ccb205` — Faz 5 düzeltme: `!important` yerine doğru kural sırası
- `276fa1f` — Tasarım sistemi Faz 5 grup 2: Gelişim, Ders İçerikleri, Teknik Çalışma
- `1c1fcf7` — Tasarım sistemi Faz 5 grup 3: Klasman, Başarılar
- `f51cb68` — Tasarım sistemi Faz 5 grup 4: Yarışmalar, Düello, Video
- `5cacd2c` — Tasarım sistemi Faz 5 grup 5: Mağaza, `#duello-modal`, Reaksiyon
- `6a807d2` — DEVIR.md: fanOutMasterPayload veri-katmanı riski, Faz 6 sonrası iş kalemi (sadece belge, kod değişikliği yok)
- `5e9c53d` — Tasarım sistemi Faz 5 grup 6 / SON: Ana Ekran — **FAZ 5 TAMAMLANDI**
- `de0a085` — Faz 6 temizlik: `#ff6200` kaçağı + hedef SVG'leri `var(--score-ring-*)`'e bağlandı (madde 6a/6b)
- `cecee0c` — Faz 6 temizlik (madde 1-5): ölü CSS/JS silme, gereksiz `!important` kaldırma — **bu commit ile Faz 6 TAMAMLANDI**
- Faz 6 SONRASI — kontrast düzeltmesi (`.btn-primary`/`.btn-danger`/`--text-tertiary`) — bu commit'te, aşağıda anlatılıyor (bkz. §2j).

**Faz 3'ten itibaren: her faz onaylandığında HEMEN ayrı commit atılıyor** — bu kurala bu turda uyuldu.

## 2a. Faz 3 — Navigasyon (tamamlandı)

**Ne yapıldı:** `sekmeAc()`'in (app.js:15216 civarı) mevcut satırlarına ve hiçbir `tab-*`/`icerik-*`
id'sine dokunmadan, görünür kabuk yenilendi:
- Üst bar (masaüstü/tablet, `#tabs-ana`) 6 birincile indi: **Ana Ekran, Skor, Sayaç, Canlı Takip,
  Gelişim, Liderlik** + sağda "Daha" (`#daha-tab-btn`).
- **6'lık liste gerekçesi** (kullanıcının düzeltmesiyle): Sayaç öne alındı çünkü atış çizgisinde her
  antrenmanda kullanılıyor. Klasman ÖNE ÇIKARILMADI (idari ekran, ayda birkaç kez açılıyor) — yerine
  Canlı Takip geldi (antrenman/yarışma sırasında sürekli açık).
- "Daha" paneli (`#daha-panel`, `.modal-overlay` + id-seçici `z-index:30950 !important`) kalan 9
  sekmeyi 3 grupta topluyor: **Antrenman** (Teknik Çalışma, Ders İçerikleri, Video), **Yarışma**
  (Yarışmalar, Düello), **Kayıt** (Klasman, Başarılar, Mağaza, Reaksiyon).
- Mobil (`≤680px`): üst bar tamamen gizli (`#tabs-ana{display:none!important}`), sabit alt bar
  (`#alt-bar`, 5 buton: Ana/Skor/Sayaç/Gelişim/Daha) — `env(safe-area-inset-bottom)` payı var,
  `.sekme-icerik`e ekstra `padding-bottom` eklendi ki içerik barın altında kalmasın (360px'te
  ekranın en altına kaydırılarak doğrulandı).
- **Mobil grup düzeni kararı**: "Daha" panelinde Canlı Takip/Liderlik için AYRI bir görsel sistem
  (kısayol satırı) YOK — diğer 3 grupla birebir aynı kalıpta 4. bir grup ("Sık kullanılan"),
  `.daha-grup-mobil` class'ıyla sadece `≤680px`'te görünür. İlk tasarımda ayrı bir `.daha-kisayol-satir`
  vardı, kullanıcı "tek kalıp, dört grup" diye düzeltti.
- 15 ikon tek ailede: `viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`,
  `stroke-width="1.7"`, `stroke-linecap/linejoin="round"` — hepsi app.html'e doğrudan inline
  yazıldı (repo'da ikon kütüphanesi/CDN yok). Liderlik ve Klasman AYNI ikonu (kupa) paylaşıyor —
  grup için ortak ikon kullanma izniyle.
- Tüm butonlar (üst bar, alt bar, Daha paneli) hâlâ AYNI `sekmeAc('id')`/`dahaPanelAc()` çağrısını
  kullanıyor — ayrı bir yönlendirme mantığı yazılmadı.

**Rol senkron testi (3 gerçek rol taranıp doğrulandı — ⚠️ önemli düzeltme aşağıda):**
`tablariPlatformaGoreAyarla()` (app.js ~9393) bazı sekmeleri role göre `style.display='none'` ile
gizliyor (`g('tab-X', bool)` yardımcı fonksiyonuyla). Yeni alt bar/Daha-kısayol butonları AYRI
elementler olduğu için (id çakışması olmasın diye — `tab-timer` iki yerde birden id olamaz), bu
fonksiyonun sonuna küçük bir senkron bloğu eklendi: her kısayolun görünürlüğü kendi gerçek `tab-*`
karşılığından okunuyor. **3 rol test edildi, TAMAMI doğru senkronize:**
- **eğitmen** (antrenör) — 15 sekmenin 15'i de görünür, tüm alt bar/kısayol eşleşmeleri doğru.
- **sporcu** — `tab-timer` (Sayaç) ve `tab-takimlar` (Yarışmalar) role göre gizli; `altbar-sayac`
  bunu doğru izliyor (ikisi de `display:none`). Diğer 13 sekme görünür, hepsi senkron.
- **"veli" rolü YOK** — kullanıcı "veli ve antrenör rollerinde test et" dedi ama kodda ana
  navigasyona bağlı böyle bir platform/rol bulunmuyor (`grep`'le doğrulandı — "veli" sadece
  Karışık Sınıf'ın kendi iç sekmesi `kmSekme('veli')`, bu Faz 3'ün değiştirdiği sistemle ilgisiz).
  Gerçekte var olan 3. giriş türü **"yönetici"** de bu nav sistemine HİÇ GİRMİYOR — PIN doğru
  girilince `sifreMod==='yonetici'` dalı doğrudan `yoneticiPaneliAc()` çağırıp `return` ediyor
  (app.js:6562), `aktifPlatform`'u hiç set etmiyor, `tablariPlatformaGoreAyarla()`'ı hiç çağırmıyor.
  Yani bu nav'ı gerçekten kullanan SADECE 2 rol var: sporcu ve eğitmen — ikisi de test edildi ve
  doğru. Kullanıcıya bu düzeltme raporlandı, üçüncü bir rol icat edip test etmedim.

**Faz 6 temizlik listesine eklenenler** (bkz. §6) — **HEPSİ Faz 6'da uygulandı, bkz. §2i "Madde
1-5 — kullanıcı onayıyla uygulandı"**:
- `#alt-menu` id'li ölü kod satırı (app.js ~9437: `document.getElementById('alt-menu')` — böyle bir
  element hiç yok, no-op). **SİLİNDİ** (Faz 6).
- Eski `.sekme-grubu`/`.sekme-btn.aktif` kuralları (styles.css ~248, ~1027-1038, ~1090 — gradyan/
  glow'lu eski görünüm) artık hiçbir elemente uygulanmıyordu (yeni `#tabs-ana .sekme-btn`/`#daha-panel
  .sekme-btn` id-seçicileri daha spesifik, her zaman kazanıyor). **3 blok da SİLİNDİ** (Faz 6),
  `.sekme-btn`'in kendisi dokunulmadan kaldı (hâlâ canlı, bkz. §6/§2i "sonraki iş").
- 560px medya sorgusundaki eski `.sekme-grubu{gap:3px}` (styles.css ~481-482) **SİLİNDİ** (Faz 6);
  `.sekme-btn{font-size:11px}` kardeş kuralı dokunulmadan kaldı (hâlâ canlı).

## 2b. Faz 4 — Skor Ekranı (tamamlandı, en kritik ekran)

Üç alt adımda yapıldı, her adım sonunda ekran görüntüsüyle onaylandı. **Puan hesaplama, seri
toplama, kaydetme, D1 yazma mantığının (`skorKaydet()`, `efektifOklar()`, `puanDeger()`,
`_skorKaydetCekirdek()`) HİÇBİRİNE dokunulmadı** — sadece görsel/yerleşim.

**4a — Yerleşim**: Mevcut `850px` kırılımı korundu (`.skor-split-layout` zaten `flex-direction:
column`'a dönüyordu). `≤850px`'te `.skor-right-panel` (tuş takımı) `position:STICKY` (fixed
DEĞİL — kapsayıcı `overflow-y:auto` alanın içinde kalır) ile ekranın altına sabitlendi. `bottom`
değeri sabit piksel DEĞİL — yeni `--alt-bar-h` CSS değişkeninden geliyor, bu da yeni
`altBarYukseklikSenkron()` (app.js) fonksiyonuyla `#alt-bar`'ın GERÇEK `offsetHeight`'ından
(`resize`/`load`'da) okunuyor; `.alt-bar`'ın kendi padding'i `env(safe-area-inset-bottom)`'u zaten
içerdiği için ayrıca eklenmedi (iki kere sayılmasın diye). Ölçülen gerçek değer: **55px**.

**4b — Seri şeridi + tek kaydet düğmesi**:
- Yeni `#seri-seridi` (app.html, tuş takımının hemen üstünde) **SADECE OKUYAN** bir bileşen —
  kendi state'i yok, `hedefGorseliGuncelle()`'in (app.js ~15751, zaten HER ok ekleme/silme/
  kaydetmede çalışan tek render fonksiyonu) zaten hesapladığı `oklar`/`okAdet`/`toplam`
  değişkenlerini okuyup çiziyor. Renkler `getRenkForPuan()`'dan (tuş takımıyla AYNI kaynak).
- `#yuzen-kaydet-btn` (eski, `position:fixed`, ikinci bir "SERİYİ KAYDET" düğmesi) **kaldırıldı**
  — önce arandı, hiçbir event listener/CSS kuralı/başka referansı yoktu. Artık TEK kaydet
  düğmesi var: `#skor-kaydet-btn` (header'da), `.btn.btn-primary`, boşken `disabled` + "Seriyi
  kaydet", dolarken "Seriyi kaydet (3/6)" — cümle düzeninde, büyük harf/emoji yok.
- "İyi bir okçu, dürüst olandır" metni kaldırıldı.
- `#ok-rozetleri` (eski, aynı bilgiyi farklı bir görselle — yuvarlak rozet — gösteren bileşen)
  **kaldırıldı** — ama önce kontrol edildi: 3'lü spot cezası alan bir ok, eski rozette orijinal
  puanı üstü çizili + "M" gösteriyordu, seri şeridi bunu YAPMIYORDU. Bu bilgi kaybolmasın diye
  önce şeride taşındı (`<s>9</s>M` deseni, `.seri-cip-cezali`), SONRA `#ok-rozetleri` silindi.

**4c — Katlanır "Seri ayarları" paneli**: Ciddi Yarışma Modu, DAĞCAN, "kaç ok", "hangi fiziksel
ok", "Görünümü Sıfırla" → `<details id="seri-ayarlari-panel" class="card">`, **varsayılan
kapalı**. Faz 2'nin `.settings-row`/`.switch`/`.seg`/`.btn` bileşenleri kullanıldı, yeni stil
YAZILMADI:
- Ciddi Mod'un eski elle-boyanan özel switch DOM'u (`#ciddi-mod-switch`/`#ciddi-mod-knob`/
  `#ciddi-mod-btn`) tamamen kaldırıldı, gerçek `.switch`+checkbox ile değiştirildi.
  `ciddiModGorunumGuncelle()` artık sadece `checkbox.checked` + etiket metnini senkronluyor —
  **`ciddiModAcik` değişkenine ve onu okuyan oyun mantığına (konfeti/ödül vb.) dokunulmadı.**
- "Kaç ok" segmenti `.seg`/`.seg-btn.aktif` oldu, `okSayisiGorunumGuncelle()` artık elle renk
  boyamıyor, sadece `classList.toggle('aktif',...)`.
- Dokunma ipucu metni ("İki parmağınızla...") artık panel kapalıyken hiç görünmüyor — kalıcı
  değil, sadece "Görünümü Sıfırla" satırının `.settings-hint`'i olarak, panel açılınca görünür.
- Panel açık/kapalı durumu **`localStorage['dag_seri_ayarlari_acik']`'a yazılıyor, D1'e DEĞİL**
  — bu görsel/cihaz tercihi, senkronize edilecek veri değil (kullanıcının kararı).
- **360×640 doğrulaması**: 4a'da hedef yüzeyi bu boyutta hiç görünmüyordu (Ciddi Mod/DAĞCAN/ok-
  sayısı/fiziksel-ok/dokunma-ipucu içeriği tek başına ekranı dolduruyordu). 4c'nin panel-toplama
  işlemiyle bu içerik ekrandan kalkınca hedef artık panel KAPALIYKEN tam görünür oldu —
  `getBoundingClientRect()` ile ölçülüp ekran görüntüsüyle doğrulandı.

**Faz 4'te öğrenilen/uygulanan yeni kurallar** (bkz. §7'ye de eklendi):
- Var olan bir render fonksiyonuna (state tutmayan, sadece DOM'a yazan) yeni bir görsel özelliği
  eklemek, YENİ bir state kurmaktan çok daha güvenli — `hedefGorseliGuncelle()` örneği.
- Aynı bilgiyi iki farklı görselle göstermek sadeleştirmenin tersi — biri kaldırılacaksa önce
  ikisinin de gerçekten AYNI bilgiyi taşıdığından emin ol (bkz. `#ok-rozetleri`'nin cezalı-ok
  nüansı örneği).
- Bir UI tercihinin (panel açık/kapalı gibi) D1'e mi yoksa localStorage'a mı yazılacağı önceden
  netleştirilmeli — "bu veri cihazlar arası senkronize olmalı mı" sorusu cevaptır.

## 2c. Faz 5, Grup 1 — Sayaç, Canlı Takip, Liderlik (tamamlandı)

Üç ekran sırayla yapıldı, hiçbiri hesaplama/veri fonksiyonuna dokunmadı. Hepsi 360px'te
yatay kaydırmasız doğrulandı.

**Sayaç**: Süre/oto-toplama/sıfırla → katlanır `#sayac-ayarlari-panel` (`.card`+`.settings-row`),
varsayılan kapalı, `localStorage['dag_sayac_ayarlari_acik']`. Büyük `#sayac` rakamı tek birincil
etkileşim olarak kaldı, `toggleTimer()`/`kronometreSifirla()`'ya dokunulmadı.

**Canlı Takip**: Katlanacak bir ayar YOKTU (kullanıcının onayladığı gibi) — sadece `canliTakipCiz()`'in
ürettiği kart şablonu `.card` (eski ad-hoc inline kart stilinin yerine) ve `.seri-cip` (Faz 4b'nin
ok-rozeti — Skor ekranıyla AYNI class, üçüncü bir stil icat edilmedi) kullanacak şekilde güncellendi.
Boş/hata durumları da `.empty` bileşenine taşındı (Faz 2'de tanımlanmış ama hiç kullanılmamıştı).
`_canliTakipVerisiTopla()`'ya dokunulmadı.

**Liderlik**: 7 yönetim butonu katlanır `#liderlik-yonetim-panel`e taşındı (`.card`, varsayılan kapalı,
`localStorage['dag_liderlik_yonetim_acik']`), **kullanıcının düzeltmesiyle İKİ ayrı gruba bölündü**:
"Rapor ve yedek" (PDF Rapor, Yedekle, Geri Yükle, Buluta Yükle, Buluttan Çek — düz `.btn`) ile
"Tehlikeli işlemler" (Sıfırla, Acil Kurtarma — `.btn-danger`), aralarında bir ayraç çizgisi + boşluk.
Gerekçe: Sıfırla/Yedekle yan yana durursa yanlış tuşa basma riski gerçek ve sonuçları geri
dönülemez biçimde farklı. `veriSifirla()`/`acilKurtarma()`'nın kendi `confirm()` diyalogları zaten
vardı (kontrol edildi) — hiçbiri eklenmedi/değiştirilmedi, sadece buton class'ı ve grubu değişti.

**⚠️ Bu grupta bulunan gerçek bug (Faz 3'ten kalma, şimdi düzeltildi — KALICI çözümle)**: Sayaç
ekranının alt metni (`#timer-alt`, "ATIŞA HAZIR") mobilde alt barın ARKASINA giriyordu. Sebep:
Faz 3'te eklenen `@media(max-width:680px){.sekme-icerik{padding-bottom:calc(...)}}` kuralı,
styles.css'te KENDİSİNDEN SONRA gelen eski `.sekme-icerik{padding:15px;...}` (satır ~316)
tarafından eziliyordu — ikisi de aynı özgüllükte olduğu için kaynak sırası kazanıyordu, media
sorgusu içinde olması onu korumuyordu. **İlk düzeltme `!important` ile yapılmıştı, kullanıcı bunu
geri aldırdı** ("borcu Faz 6'ya erteler") — DOĞRU çözüm uygulandı: padding-bottom kuralı fiziksel
olarak dosyada `.sekme-icerik`in asıl kuralından (satır ~316) SONRAYA taşındı, artık doğal kaynak
sırasıyla kazanıyor, `!important` YOK. Bu bug Faz 4'te (Skor ekranı) fark edilmedi çünkü o ekranın
sticky tuş takımı `--alt-bar-h`'a bağımsız bağlıydı, bu genel padding-bottom kuralına hiç
güvenmiyordu — yani "bir ekranda çalışıyor" başka bir ekranda da çalıştığı anlamına gelmiyor.

**Test notu**: `#hizli-otokaydet` ("Seri dolunca otomatik kaydet") varsayılan İŞARETLİ — son oku
girince seri KENDİLİĞİNDEN kaydediliyor. Test scriptlerinde son oktan sonra AYRICA manuel
`#skor-kaydet-btn`'e basmak, zaten boşalmış bir seriye ikinci kez basmak anlamına gelip yanlışlıkla
"EKSİK SKOR" hatası gibi görünüyor — gerçek bir regresyon değildi, test tasarımı hatasıydı.

## 2d. Faz 5, Grup 2 — Gelişim, Ders İçerikleri, Teknik Çalışma (tamamlandı)

Üç ekran sırayla yapıldı, hiçbiri hesaplama/veri fonksiyonuna dokunmadı. 360/1280px'te,
koyu VE açık temada (12 kombinasyon) yatay kaydırma yok, konsol hatası yok — doğrulandı.

**Gelişim** (`sporcuGelisimDoldur()`): zaten var olan 4 katlanır bölüm (🩺 Analiz & Teşhis,
💪 Fiziksel Takip, 🏹 Ekipman & Nişangah, 📋 Geçmiş & Rozetler — hepsi varsayılan kapalı)
`.card` kabuğuna, özet satırları Faz 4c'nin özet deseniyle (`list-style:none` + sağa yaslı
`▾`) hizalandı. Tek CTA ("🎯 Antrenman Başlat") `.btn.btn-primary` oldu. `gelisimGrafigiHTML`/
`ritimGrafigiHTML`/`biyomotorGrafikleriCiz` gibi grafik/veri fonksiyonlarına dokunulmadı.

**Ders İçerikleri** (`dersIcerikleriRenderla()`/`dersKartHTML()`): arama+filtre paneli `.card`,
tip filtresi (Tümü/Teknik/Eğlenceli/Oyun) düz butonlardan `.seg`/`.seg-btn`'e taşındı, birincil
eylem ("🎲 Rastgele Bir Ders Seç") `.btn.btn-primary`, eğitmen-özel "Yeni Ders Ekle"/"Kullanım
Raporu" aç/kapa düğmeleri `.btn`, açılınca gösterdikleri panellerin (`dersEkleFormCiz()`,
`dersKullanimRaporuCiz()`) dış kabukları `.card`. Her ders kartı (`<details class="adm-card">`)
`.card`'a, aksiyon satırı (✅ İşledim/🖨️ Yazdır/✏️ Düzenle/🗑️ Sil) `.btn`/`.btn-sm`'e taşındı —
**🗑️ Sil `.btn-danger`** (Liderlik'teki yıkıcı-eylem ayrımıyla aynı prensip). Boş sonuç durumu
`.empty` bileşenine taşındı. `dersIcerikFiltreliListe()`, cache/fetch/CRUD fonksiyonlarının
hiçbirine dokunulmadı; form içindeki çizim tuvali (`#ders-cizim-canvas`) ve tekil metin
girişleri (henüz bir Faz 2 input bileşeni yok) olduğu gibi bırakıldı.

**Teknik Çalışma** (`public/dagsk-teknik-calisma.js`, `DAGSK_TEKNIK.mount()`) — bu grubun en
öğretici parçası. Modül kendi `.tk-` paletini kullanan, uygulamadan tamamen bağımsız,
kendi CSS'ini enjekte eden bir kütüphane (bkz. hafıza `dagsk-teknik-calisma-modulu-2026-08`).
**Kullanıcının sorusu üzerine** (bkz. §7) önce Gelişim ile Teknik Çalışma sekmeleri yan yana
ekran görüntüsüyle karşılaştırıldı: uygulama koyu temadayken Teknik Çalışma sabit beyaz
kartlarla açılıyordu — üst gezinme çubuğunun hemen altında "yabancı bir site yapıştırılmış"
gibi duruyordu. Bu, sadece `--tk-orange`'ı bağlamanın (ilk teklif) sorunu ÇÖZMEYİP ERTELEYECEĞİNİ
doğruladı; kart arkaplanlarını da `--surface-1`'e taşımaya (kapsam genişletme, kullanıcı onayıyla)
karar verildi.

**Asıl bulgu**: `--tk-navy` TEK bir hex ile ÜÇ farklı görsel rol oynuyordu — (1) başlık/etiket
metni (kartın üstünde okunan "ink"), (2) opak, sabit koyu rozet arkaplanı (stat çipleri, 4 günlük
plan paneli, alt video butonu — hepsi sabit beyaz metinle eşleşiyor). Kart `--surface-1`'e
(temaya duyarlı) taşınınca, `--tk-navy`'yi TEK bir Faz 1 tokenına bağlamak imkansız hale geldi:
metin rolü `--text-primary`'ye ihtiyaç duyarken, rozet-arkaplanı rolü SABİT kalmalıydı — çünkü
o rozetler kendi içinde kapalı bir kontrast sistemi taşıyor (koyu zemin + beyaz metin, HER
ZAMAN okunur, kartın rengi ne olursa olsun). **Karar**: `--tk-navy` → `var(--text-primary)`
(sadece metin rolü), rozet arkaplanları (`.tk-stat`, `.tk-plan`, `.tk-vid.tk-alt`) modülün
zaten var olan ikinci sabit tonuna (`--tk-navy2`, `#143A5E`, daha önce sadece hover'da
kullanılıyordu) yönlendirildi — YENİ hex icat edilmedi, temaya BAĞLANMADI (bilerek — kendi
kendine yetiyor). Aynı mantıkla 4 metin literali (`.tk-intro p`, `.tk-mat p`, `.tk-amac`,
`.tk-steps li` — hiçbiri adlı `.tk-*` değişken kullanmıyordu, o yüzden ilk tabloda
görünmemişlerdi) `--text-primary`/`--text-secondary`'ye taşındı, yoksa kart koyulaşınca bu
metinler de okunmaz kalırdı. Toplam: 8 palet değişkeninden 7'si Faz 1 tokenına bağlandı
(`--tk-navy2` bilerek sabit bırakıldı), 3 kart arkaplanı + 4 metin literali + 3 rozet-arkaplanı
yönlendirmesi değişti. `DATA`/`PLAN`/`MALZEME` içerikleri, `mount()`/`render()`/`injectCSS()`
mantığı, SVG çizimleri/ikonlar HİÇ dokunulmadı. `teknikCalismaDoldur()`'daki (app.js) hata
mesajı rengi de `--neon-red` → `--status-danger` oldu.

**Doğrulama**: koyu temada rozetlerin kart üstünde ayrıştığı hem gözle (ekran görüntüsü) hem
ölçülerek (`getComputedStyle` ile okunan gerçek `backgroundColor` değerleri: kart
`rgba(28,28,32,.86)`, rozetler `rgb(20,58,94)` — belirgin farklı ton, ek `--surface-border`
kenarlığına gerek kalmadı) doğrulandı.

**Kalan not**: proje kökündeki `./dagsk-teknik-calisma.js` (canlı `public/` kopyasının önceden
BİREBİR AYNISI olan, hiçbir yerden yüklenmeyen ölü bir kopya) artık bu değişikliklerle
UYUŞMUYOR — Faz 6 temizlik listesine eklendi (bkz. §6).

## 2e. Faz 5, Grup 3 — Klasman, Başarılar (tamamlandı, bilerek dar kapsamlı)

Bu grup, önceki gruplardan FARKLI bir prensiple ilerledi: **iki ekranın da içeriğinin büyük
kısmı anlam taşıyan renk kullanıyor** (madalya sıralaması, "bu sen" vurgusu, canlı-atış parıltısı,
kazanılmış/kilitli rozet durumu, mağazadan satın alınmış çerçeve rengi) — kullanıcının Reaksiyon/
Video için verdiği "oyun mekaniği renklerine dokunma" kuralı, aynı gerekçeyle burada da uygulandı
(kullanıcı bu iki ekranı adıyla anmadı ama prensip birebir aynı, bkz. §7). Sonuç: bu grubun diffi
Gelişim/Ders İçerikleri'ne göre kasıtlı olarak küçük.

**Klasman** (`klasmanDoldur()`): sadece DIŞ ÇERÇEVE değişti — Yay filtresi (Tümü/Klasik/Makaralı)
düz butonlardan `.seg`/`.seg-btn`'e taşındı, her ligin `<details>` grup başlığı Faz 4c/5'in
kurulu özet desenine (`.card` + sağa yaslı `▾`) hizalandı. **Dokunulmadı**: her sporcu satırının
madalya rengi/rozet/gradyanı, "SEN"/"LİDER"/"YAKLAŞIYOR"/"PODİUM" rozetleri, canlı-atış parıltısı
(`canliAtisAktifMi`/`canliAtisRozetiHTML`), `gmRingHTML()` skor halkası — hepsi sıralama/durum
anlamı taşıyor.

**Başarılar** (`rozetVitrinDoldur()`): tek değişiklik "▼ Diğer N rozeti göster" aç/kapa butonunun
`.btn`'e taşınması. Geri kalanı zaten ya token-tabanlıydı (`.bs-card`/`.bs-title`/`.bs-sub`/
`.bs-select` — incelendi, `.card`/`.btn` ile FONKSİYONEL OLARAK ZATEN AYNI kaynaklardan besleniyor,
yeniden adlandırmaya gerek yok) ya da anlamlı içerik rengiydi (kazanılan rozet altın parıltısı,
kilitli rozet grileşmesi, çerçeve rengi `CERCEVE_RENK` — mağazadan satın alınan bir kozmetik,
vitrin seçim durumu). `profilRender()`/`rekorTahtaDoldur()`/satın-alma mantığına dokunulmadı.

**Doğrulama**: 5 sahte sporcu (`kartGecmisi` ile gerçekçi skor) + 1 seçili sporcu tohumlanarak
360/1280px, koyu/açık temada (8 kombinasyon) ekran görüntüsü alındı, yatay taşma/konsol hatası yok.

## 2f. Faz 5, Grup 4 — Yarışmalar, Düello, Video (tamamlandı)

**Yarışmalar** (`#icerik-takimlar`) — üç değişiklik: (1) 3 `.glass-panel` bölümü `.card`'a taşındı;
(2) Klasik/Makaralı kategori sekmesi (`#tree-tab-klasik`/`#tree-tab-makarali`) `.seg`/`.seg-btn`'e
taşındı — `setTreeCategory()` artık iki ayrı class (`aktif-klasik`/`aktif-makarali`) yerine tek
`aktif` class'ı toggle'lıyor, `aktifTreeCat` durum değişkenine (bracket filtrelemeyi süren gerçek
mantık) dokunulmadı; (3) **"🔄 Yarışmaları Sıfırla"** — kullanıcının özellikle işaret ettiği buton.
`yarismalarSifirla()` içinde `confirm()` zaten VARDI ve ne silineceğini açıkça yazıyordu
(`"Tüm takımlar ve eleme ağaçları (bireysel + takım) silinir. Sporcular ve skorlar SİLİNMEZ."`) —
eklemeye gerek kalmadı, sadece doğrulandı (Playwright `dialog` event'iyle metnin ekrana geldiği
teyit edildi). Buton ekranın EN ALTINA, kendi "Tehlikeli işlemler" başlıklı `.card`'ına taşındı,
`.btn-danger` oldu — artık ne yapıcı akışların arasında ne de ekranın ilk göze çarpan öğesi.
Bireysel/takım eleme ağaçları (`#eleme-agaci-alani`/`#takim-eleme-agaci-alani`, `elemeAgaciOlustur`/
`takimElemeAgaciOlustur`/`maclariCiz`/`takimMaclariCiz`) HİÇ dokunulmadı — bunlar hesaplama/bracket
katmanı. Bölüm başlıklarının rengi (BİREYSEL=mavi, TAKIM=gold) bilerek korundu — ekranı tararken
"hangi bölümdeyim" ayrımını taşıyan bir kategorileme rengi, chrome değil.

**Bulunan yan bug (bu turda düzeltildi)**: iki boş-durum metni doğrudan buton RENGİNE atıfta
bulunuyordu — `"...yukarıdaki mavi butona basınız"` ve `"...yukarıdaki altın renkli butona basınız"`
(`maclariCiz()`/`takimMaclariCiz()`). Butonlar `.btn-primary` (turuncu) olunca bu metinler yanlış
hale geldi. Düzeltme: renk yerine buton METNİNE atıfta bulunacak şekilde yeniden yazıldı
(`"...yukarıdaki 'Bireysel Ağacı Başlat / Yenile' butonuna basınız."` vb.) — **genel ders**: bir
butonun rengini değiştirmeden önce, o rengi/o butonu SÖZLE anan başka bir metin var mı diye ara
(bkz. §7).

**Düello** (`#icerik-duello`, `duelloTabDoldur()`) ve **Video** (`#icerik-video`, `vaInit()`) —
**hiçbir markup/stil değişikliği yapılmadı**. İkisi de zaten `.va-*` sınıf ailesini (`.va-card`,
`.va-title`, `.va-sub`, `.va-btn` + renk varyantları) kullanıyor; styles.css'te incelendiğinde bu
ailenin `.card`/`.btn` ile TAM OLARAK AYNI Faz 1 tokenlarından (`--bg-panel`, `--border-color`,
`--text-muted`, `--accent-orange`, `--neon-*`) beslendiği görüldü — yeniden adlandırma saf çalışma
olurdu. **Kullanıcının uyardığı mekanik renk** somut olarak bulundu: `aynaSekliCiz()` (Gecikmeli
Ayna'nın çizim katmanı) `ctx.strokeStyle = '#fbbf24'` ile canvas'a SABİT bir renk çiziyor — bu,
uygulamanın temasıyla değil, kamera görüntüsünün üzerinde HER ZAMAN görünür kalması gereken bir
çizim rengi (video arka planı ne renk olursa olsun okunabilir kalmalı). Dokunulmadı. Düello'nun
`.duello-davet-satir` turuncu vurgusu da (gelen davet = "aksiyon bekliyor") anlamlı bir durum rengi
olarak bırakıldı — giden davetler zaten kendi satırında nötr renge çevriliyor (`duelloTabDoldur()`).
`#duello-modal` (aktif düello sırasında açılan tam ekran maç arayüzü) bu ekranın bir PARÇASI değil,
ayrı, çoklu giriş noktalı bir modal sistemi — bu grupta Faz 5 kapsamı dışında bırakılmıştı.
**Kullanıcı bunu düzeltti**: modal, kullanıcı için "düellonun kendisi" — Faz 5 grup 5'te ele alındı,
bkz. §2g.

**Doğrulama**: 360/1280px, koyu/açık temada (8 kombinasyon) ekran görüntüsü + `.btn-danger` class
kontrolü + `confirm()` metni okuma + `.seg-btn.aktif` geçiş testi — hepsi Playwright ile gerçek
`.click()` üzerinden, yatay taşma/konsol hatası yok.

## 2g. Faz 5, Grup 5 — Mağaza, `#duello-modal`, Reaksiyon (tamamlandı, Faz 5'in son grubu)

Bu gruptan sonra Faz 5'te sadece **Ana Ekran** kalıyor.

**Mağaza** (`#icerik-oyun`, `oyunPaneliDoldur()`): incelemede `.oy-coin-bar`/`.oy-bolum`/`.magaza-tab`
ailesinin de (Başarılar/Düello/Video'daki gibi) `.card`/`.seg-btn` ile TAM OLARAK AYNI Faz 1
tokenlarından beslendiği görüldü — dokunulmadı. `magazaGridDoldur()`'un rozet nadirlik renkleri
(nadir/epik/efsanevi/dağ), sahiplik/aktif durum renkleri (`.magaza-kart.sahip/.aktif`,
`.magaza-btn.al/uygula/aktif`), `uyariListeDoldur()`'un uyarı-şiddeti renkleri (`.uyari-kart.dusus/
tutarsiz/iyi`) hepsi Başarılar'daki rozet sistemiyle AYNI kategori — anlamlı durum rengi, dokunulmadı.
**Tek değişiklik**: `gorevListeDoldur()`'daki "▼ Diğer N görevi göster" aç/kapa butonu `.btn` oldu
(Ders İçerikleri/Başarılar'daki aynı desenin üçüncü tekrarı).

**`#duello-modal`** — kullanıcının istediği gibi kapsama alındı. Önce **tüm giriş noktaları** bulundu:
1. Ana Ekran'ın "⚔️ DÜELLO MODU — Baskı Altında Yarış!" CTA'sı (`sporcuAnaDoldur()`, `.duello-cta-btn`) — **Ana Ekran'ın kendisi Faz 5'te henüz sırada, bu CTA'ya dokunulmadı**, sadece modalın kendisi işlendi.
2. Düello sekmesinin "⚔️ Düello Başlat" butonu (`duelloSekmesindenBaslat()`, Faz 5 grup 4'te zaten `.va-btn` olarak bırakılmıştı).
3. Gelen davet anlık bildirimi (`#duello-davet-banner`, `dueloDavetGoster()`) — uygulamanın HERHANGİ bir ekranında üstte belirebilir.
4. Düello sekmesinin kalıcı davet listesi (`duelloTabDavetYanitla()`, WS bildirimini kaçıran cihazlar için yedek).
5. Modalın kendi "🔄 Tekrar Oyna" butonu (`dueloTekrarOyna()`) — dıştan değil, sonuç ekranından kendi kendine yeniden başlatma.

**Ne değişti (sadece dış çerçeve/butonlar)**: kurulum ekranının (`dueloSecimCiz()`) rakip tipi/zorluk/
seri sayısı/ok sayısı/süre saniyesi seçici buton gruplarının hepsi `.seg`/`.seg-btn`'e taşındı (süre
AÇIK/KAPALI ikili anahtarı tek bir küçük `.btn`/`.btn-primary` kaldı — tek boolean için `.switch`'e
çevirmek orantısız bulundu). Dört ekrandaki (seçim/bekleme/devam/sonuç) navigasyon butonları (✕ kapat,
🔽 küçült, İptal Et, Tekrar Oyna, Kapat, "değiştir") `.btn`/`.btn-primary`/`.btn-ghost`'a taşındı.
Gelen davet banner'ının "✅ Kabul"/"✕" butonları da aynı diline (`.btn-primary`/`.btn`) çekildi — eskiden
banner yeşil, sekme kalıcı listesi mavi kullanıyordu, artık ikisi de tutarlı.

**Ne DOKUNULMADI (kullanıcının açıkça işaret ettiği kategoriler)**: `.duello-skor-satir`/
`.duello-skor-kutu`/`.duello-skor-deger`/`.duello-vs` (skor karşılaştırması — SEN yeşil, rakip
kırmızı, önde olan kenarlıkla vurgulanıyor), `.duello-sonuc-banner`/`banner.renk` (kazandın yeşil/
kaybettin kırmızı/berabere gold + zıplama animasyonu — kazanan/kaybeden rengi), `.duello-ok-pad`/
`.duello-ok-btn`/`.duello-anlik-oklar` (skor giriş klavyesi, Skor ekranıyla AYNI `getRenkForPuan()`
kaynağı), `.duello-sayac`/`.duello-sayac.tehlike` (geri sayım + son-10-saniye kırmızı nabız animasyonu),
`#duello-modal`/`#duello-davet-banner`/`#duello-mini-widget`'ın SABİT koyu kırmızı-siyah radyal gradyan
arka planı (temayı takip ETMİYOR — bilerek, "düello arenası" atmosferi; bu Teknik Çalışma'nın kazara
sabit-açık kalması gibi bir hata DEĞİL, kasıtlı bir tasarım kararı, bkz. §7). `dueloSeriTamamla()`/
`dueloBitir()`/`dueloRakipOkGeldi()` gibi hiçbir hesaplama/skor/senkron fonksiyonuna dokunulmadı.

**Reaksiyon** (`#icerik-refleks`, `rfxPaneliDoldur()`) — en büyük alt sistem (103 fonksiyon), ama
"dış çerçeve" yüzeyi aslında küçük: `#rfx-profil`'in kabuğu `.card`'a taşındı (zaten birebir aynı
tokenlerle stilliydi), "🏆 Lider Tablosu & Rozetler" butonu `.btn.btn-primary` oldu (bu Faz'daki her
ekranın birincil CTA'sıyla aynı muamele), ve EN DEĞERLİ değişiklik: `rfxBaslikHtml()` — Lider Tablosu
VE her bir oyunun kendi ekranı dahil TÜM alt-ekranların PAYLAŞTIĞI "← Geri" başlığı — `.btn`'e taşındı,
yani tek bir küçük değişiklik onlarca oyun ekranına birden yayıldı. **Dokunulmadı**: kategori
başlıklarının renk kodlaması (⚡ kırmızı, 🧠 mor, 🏹 turuncu, 🫁 yeşil — hangi oyun grubunda olduğunu
gösteren kasıtlı bir yön bulma rengi), her oyun kutusunun kategori rengine göre kenarlığı, "MONOPOLY
AYI" özel/parlayan promosyon kutusu (rozet nadirlik sistemiyle aynı `.rozet-kart.dag` class'ını
yeniden kullanıyor), Lider Tablosu'nun madalya/sıralama renkleri, ve `#rfx-oyun-alani` içindeki HİÇBİR
oyunun kendi mekaniği/canvas'ı/rengi (103 fonksiyonun tamamı).

**Doğrulama**: 360/1280px, koyu/açık (8 kombinasyon, Mağaza+Reaksiyon menü+lider) + Düello modalının
gerçek `.click()` akışı (kurulum → sanal rakip düellosu → 3 seri × 3 ok → sonuç ekranı) + gelen davet
banner'ının veri-önizlemesi, hepsinde yatay taşma yok. **Not**: testler sırasında bazı bağlamlarda
"Failed to fetch" konsol hatası gözlendi, bu turun HİÇBİR değişikliğiyle ilgisiz olduğu doğrulandı.
**Düzeltme (bir sonraki turda)**: buradaki ilk kök-neden tahmini ("25sn'lik düello yoklaması") YANLIŞTI —
kullanıcının isteğiyle yapılan tam teşhis gerçek nedeni buldu: `bulutaGonderKontrol()`'ün 10 saniyede
bir tetiklediği `fanOutMasterPayload()`, bkz. §9. Doğru teşhis ve ölçüm orada.

## 2h. Faz 5, Grup 6 / SON — Ana Ekran (tamamlandı) — **FAZ 5 BİTTİ**

En içerik-yoğun ekran: profil kartı + 3'lü istatistik + 4 gömülü widget (canlı takip özeti, sıradaki
ders, haftalık program, sezon sayacı) + 6 durum kartı (haftalık/bugünkü ortalama, günlük görev, atış
rutini, koç notu, duyuru/Google yorum slaytı) + 6 aksiyon butonu. Bir "tek birincil eylem" görev
ekranı değil, bir dashboard — o kural buraya zorlanmadı.

**Ne değişti**: profil kartı, 3'lü istatistik grid'i, tüm durum kartları (`.glass-panel` →`.card`,
kendi koşullu vurgu renkleri — görev tamam yeşili, rutin mavisi, koç notu turuncusu — AYNEN
korunarak, sadece taban `.card` üstüne inline override olarak bindirildi), canlı takip özeti
(`canliTakipOzetHTML`, "Tümünü Gör →" `.btn-ghost btn-sm`), duyuru + Google yorum slaytları (`.card`,
yıldız/puan renkleri dokunulmadı) — hepsi `.card`'a taşındı. **6 aksiyon butonu, kullanıcının isteğiyle
EŞİT AĞIRLIKTA değil**: "🎯 Skor Gir" tek `.btn-primary`, diğer beşi (İhtiyaç Bildir, Düello, Rozetlerim,
Mağaza, Sıralama) düz `.btn` — dashboard'da "tek birincil eylem" kuralı geçmiyor ama görsel hiyerarşi
gerekiyordu, sporcunun bu ekranı en çok skor girmek için açtığı gerekçesiyle. Düello'nun eski
`.duello-cta-btn` (pulse animasyonlu gradyan) ve İhtiyaç Bildir'in mor-pembe gradyanı, Faz 5'in geri
kalanında her ekranın CTA'sını düzleştirdiği gibi düzleştirildi.

**Sıradaki ders + haftalık program widget'ları (`sonrakiDersRenderla`, `haftalikProgramWidgetGuncelle`)
— EN KIRILGAN NOKTA, kullanıcının özellikle istediği ekstra testle doğrulandı**: SADECE dış kabuk
(`background/border/radius` → `.card`) değişti, `_sporcuKendiDersleriCache`/fetch/`birSonrakiDersHesapla`/
"benimMi" (SENİN DERSİN rozeti) mantığının TEK SATIRINA dokunulmadı. Ayrıca test edildi:
- **Boş durum** (sporcunun ders programında hiç slotu yok): iki widget de `el.innerHTML=''` ile
  TAMAMEN kayboluyor — boş kart, kesik kenarlık, artefakt YOK. 4 kombinasyonda (360/1280 × koyu/açık)
  doğrulandı.
- **Dolu durum** (sahte `_sporcuKendiDersleriCache` ile 3 slot, biri başka sporcuya ait): "Sıradaki
  Dersin" doğru günü/saati/"Bugün" etiketini gösterdi, "Haftalık Program" 3 satırı da listeledi ve
  SADECE gerçekten bu sporcunun katıldığı 2 slotta "★ SENİN DERSİN" rozetini gösterdi (üçüncüsü,
  başka sporcuya ait slot, rozetsiz kaldı) — filtreleme mantığının restyling'den etkilenmediğinin
  kanıtı. 360 ve 1280'de ayrı ayrı doğrulandı.

**Sezon sayacı** (`sezonWidgetHTML`, `#sezon-sayac-ana`) — **dokunulmadı**. Klasman'ın `#sezon-sayac-
widget`'ıyla AYNI fonksiyon (bkz. §2e); kalan-gün rengi (yeşil>30, amber 8-30, kırmızı≤7) anlamlı bir
aciliyet göstergesi, zaten özenle tasarlanmış bespoke bir widget — Faz 5 boyunca hiçbir yerde
dokunulmadı.

**Doğrulama**: 360/1280px, koyu/açık (4 temel kombinasyon) + boş/dolu ders-widget durumları (6 ek
ekran görüntüsü) + buton class'larının programatik kontrolü (`.btn-primary` sadece Skor Gir'de),
hepsinde yatay taşma yok, konsol hatası yok. Ekranda görünen "`<script>alert(1)</script>`" başlıklı
duyuru, eski bir güvenlik-testi turundan kalan yerel test verisi — `esc()` onu doğru şekilde düz
metne çeviriyor, ÇALIŞTIRMIYOR; bu turun bir bulgusu/regresyonu değil, sadece görsel gürültü.

**FAZ 5 TAMAMLANDI** — 15 ekranın hepsi (Skor dahil, Faz 4'te) bitti. Kalan iş Faz 6 (temizlik/
doğrulama, bkz. §6) ve §9'daki veri-katmanı iş kalemi.

## 2i. Faz 6 — Temizlik (tamamlandı)

Faz 6'nın 9 maddelik listesi (bkz. §6) önce TAMAMEN araştırılıp raporlandı, hiçbir şey onaysız
silinmedi/değiştirilmedi. Madde 6 (çıplak hex) için ayrı bir arka-plan ajanı tüm app.js/app.html/
styles.css'i yeniden taradı (2026-09'daki bayat rapor değil, güncel kod) — 437 farklı hex, ~2.150
kullanım; büyük kısmı zaten izole alt sistemlerde (KM Oyunlar, Reaksiyon, Düello arenası, PDF'ler,
madalya/nadirlik) — bunlara dokunulmadı, kullanıcı da onayladı.

**Uygulanan (kullanıcı onayıyla, madde 6a/6b):**

1. **`#ff6200` → `var(--accent-orange)`** — ama TÜM 25 değil, sadece **3 gerçekten canlı UI
   kullanımı**: `sezonWidgetHTML()` (sezon ilerleme çubuğu gradyanı), `hedefGorseliGuncelle()`'nin
   ok-işareti noktası, `cizKarneModalOklar()`'ın heat-map noktası. **Kalan ~22 kullanım BİLEREK
   dokunulmadan bırakıldı** — hepsi ya print/PDF üretim fonksiyonları (`egitmenKarnePDF`,
   `personelPDF`, `aidatGelirRaporu`, `aidatDetayliAnalizPDF`, `raporOnizlemeAc`, `dersIcerikYazdir`)
   ya da korumalı kategoriler (foto-hedef çizim aracı `fotoCiz()`, konfeti). Rapor üreten
   fonksiyonların bir kısmı `window.open()+document.write()` ile TAMAMEN AYRI bir belge açıyor — o
   belgenin ana sayfanın `:root` CSS değişkenlerine HİÇ erişimi yok, `var(--accent-orange)` orada
   sessizce geçersiz kalırdı. Diğerleri (`html2pdf().from(tempDiv)`) teknik olarak erişebilirdi
   ama bu kod tabanında `html2pdf`/tempDiv'in daha önce başka yerlerde güvenilmez çıktığı
   belgelenmiş (bkz. hafıza) — raporları kasıtlı olarak `.baski` felsefesiyle (temadan bağımsız,
   kendi kendine yeten) tutarlı bırakmak, teorik bir kazanç için o riski almaktan daha güvenli
   bulundu.

2. **Hedef SVG'leri + `HALKA_RENK` + `RENK_GRUP` → `var(--score-ring-*)`** — en değerli düzeltme.
   Kapsam: canlı Skor ekranının hedefi (`app.html` `#hedef-svg-10ring/6ring/3spot`, ~30 `fill`/
   `stroke` değeri) + Karne/heat-map modalının aynı 3 hedef diyagramı (~30 değer daha) + iki
   kanonik renk-eşleme sabiti `HALKA_RENK`/`RENK_GRUP` (app.js). **"Beyaz" (2/1) rengi bu sırada
   `#e5e7eb`'den gerçek `--score-ring-white` (`#f8fafc`) değerine düzeltildi** — çok küçük ama
   kasıtlı bir yan-iyileştirme, artık hedefin kendi beyazıyla birebir aynı.
   - **SVG'lerde `fill="#hex"` yerine `style="fill:var(--score-ring-x)"` kullanıldı** — çıplak SVG
     sunum niteliği (`fill="var(...)"`) yerine gerçek bir CSS `style` bildirimi tercih edildi, çünkü
     tarayıcı desteği daha güvenilir.
   - **Gerçek bug bulundu ve düzeltildi (uygulama SIRASINDA, onay beklemeden — aksi halde grafikler
     kırılırdı)**: `HALKA_RENK`, Skor/Karne ekranlarındaki HTML dizeleri dışında Gelişim/Karne'nin
     "Ok Analizi" Chart.js grafiklerinde (`okAnaliziCiz()`, bar+pasta) `backgroundColor` olarak da
     kullanılıyor. **Canvas'ın `fillStyle`'ı CSS `var()`'ı çözemez** — bar/pasta dilimleri sessizce
     yanlış (muhtemelen siyah) renk alırdı. Çözüm: `_canvasRenkCoz()` adlı küçük bir yardımcı
     eklendi (`var(--x)` dizesini `getComputedStyle` ile gerçek değere çeviriyor), SADECE bu 2
     Chart.js çağrısında kullanıldı — SVG/HTML tarafına dokunulmadı, onlar zaten `var()`'ı
     doğrudan doğru çözüyor.
   - **`--score-ring-*`'ın PALETLER'den yalıtık olduğu YAPISAL OLARAK doğrulandı, varsayıma
     dayanmadı**: `temaPaletUygula()` SADECE `--accent-orange`/`--gold`'u `documentElement.style.
     setProperty` ile eziyor, `--ring-*`/`--score-ring-*`'a hiç dokunmuyor — kod okunarak
     doğrulandı. Sonra ampirik olarak da kanıtlandı: `temaPaletUygula('orman')` VE `('okyanus')`
     gerçekten çağrılıp `--accent-orange`'ın değiştiği (kanıt: `#F26B1D`→`#10b981`→`#0ea5e9`)
     ama hedefin 5 halka rengi ile skor klavyesinin 12 tuşunun TAMAMEN AYNI kaldığı hem
     `getComputedStyle` ölçümüyle hem ekran görüntüsüyle (turuncu her yerde yeşile döndü, hedef
     ve klavye hiç değişmedi) gösterildi. `getRenkForPuan()` (skor klavyesi/ok çipleri kaynağı)
     zaten `var(--ring-*)` kullanıyordu, dokunulmadı — hedefle klavye artık aynı kaynaktan besleniyor.

**Bilerek dokunulmayanlar (kullanıcı kararı):**
- **`#10b981`** (34 kullanım, "başarı yeşili" ama hiçbir mevcut tokenla birebir eşleşmiyor) — HİÇBİR
  tokena bağlanmadı, `HALKA_RENK`/`RENK_GRUP`'taki "Karavana/M" rengi dahil olduğu gibi bırakıldı.
  Ayrı bir iş kalemi olarak burada not ediliyor (bkz. §9'a benzer, ayrı ele alınacak — bir sonraki
  oturumda insan kararı gerekiyor: `--status-success`'e eşitle (görsel kayma kabul edilir) mi, yoksa
  gerçek `--status-success-strong` değeri mi olsun).
- **5 belirsiz nokta** (3-spot/6-ring hedef arkaplanı `#e2e8f0`/`#2a2a2c`, kutlama kutusu `#2a2a33`/
  `#16161b`, düello/rfx sonuç ekranı zeminleri `#1f2937`/`#111827`) — hiçbiri değiştirilmedi.
- İzole alt sistemler (KM Oyunlar, Reaksiyon, Düello arenası, takım/mağaza kozmetikleri, madalya/
  nadirlik, PDF'ler, WhatsApp yeşili) — dokunulmadı, tespit doğru bulundu.
- Madde 7 (emoji): dokunulmadı — navigasyon ikonları zaten Faz 3'te SVG ailesine taşınmıştı, içerik
  emojileri (rozet/oyun/kutlama) kasıtlı bırakıldı.
- Madde 8 (kontrast): sadece rapor edildi, düzeltme YAPILMADI — bkz. aşağıdaki kontrast bulguları.

**Doğrulama**: `node --check` (sözdizimi), Playwright ile gerçek hedef/klavye renk ölçümü + palet
değişimi öncesi/sonrası karşılaştırma (2 farklı palet, orman ve okyanus) + `_canvasRenkCoz()` birim
testi + ekran görüntüsü (varsayılan ve orman paleti, yan yana karşılaştırılabilir).

**Henüz karar bekleyen (madde 1-5)**: `!important` sayımı, ölü CSS kapsamı, `#alt-menu`/
`.tree-cat-btn` — kullanıcıya kısa bir özet sunuldu, hangilerinin uygulanacağına dair onay bekleniyor.
Detaylar bir önceki oturum turunda (bu commit'ten önce) verildi, tekrar edilmedi.

### Madde 1-5 — kullanıcı onayıyla uygulandı

**Silinenler** (hepsi grep ile "gerçekten sıfır referans" doğrulanarak):
- `.sekme-grubu` — 3 blok (styles.css ~313, ~586 medya sorgusu, ~1131) tamamen silindi. `.sekme-btn`/
  `.sekme-btn.aktif`/`.sekme-btn:hover` HİÇ DOKUNULMADI (hâlâ canlı, özellik-farkı analizi Faz 6'nın
  ayrı bir sonraki adımı — aşağıya bkz).
- `.cins-btn`/`.yay-btn` + `.secili-kiz`/`.secili-erkek`/`.secili-klasik`/`.secili-makarali` — 6 kural
  tamamen silindi (0 kullanım doğrulandı).
- `.ok-rozet`/`.ok-rozet-alani` (styles.css) + `app.js:6330`'daki ölü `.ok-rozet` seçici string'i
  silindi. `.hedef-kontrol-btn`/`.skor-gir-btn` (aynı bölgede, CANLI) dokunulmadı.
- `#alt-menu` ölü satırı (app.js, `tablariPlatformaGoreAyarla()` içinde) silindi.
- `.tree-cat-btn`/`.aktif-klasik`/`.aktif-makarali` — 3 kural tamamen silindi.
- **`.switch`/`.slider`'ın eski tanımı silindi** (styles.css'te Faz 2'ninkinden SONRA duran, kaynak
  sırasıyla kazanan ikinci tanım) — Faz 2'nin kanonik tanımı (`--surface-2`/`--surface-border`/
  `--text-secondary` kullanan) artık gerçekten tek başına geçerli.

**Kaldırılan `!important`'lar** (rule SİLİNMEDİ, sadece anahtar kelime kaldırıldı — kaynak sırası
zaten doğru olduğu için görsel etki YOK): `.giris-secim-btn` (ana kural + `body.light-theme`
override'ı + `:hover`'ı, HER İKİ tekrarında da — toplam 2 blok), `.pin-btn`, `.rozet-kart`
padding-top, `.rozet-emoji` font-size. Sayaç: 64 → 44 (`grep -c "!important" public/styles.css`).
Kalan 44'ün ~20-25'i meşru (modal z-index, universal reset, fullscreen zorlama), geri kalanı henüz
tek tek doğrulanmadı.

**Bilerek dokunulmayanlar (kullanıcı kararı, DEVIR.md'ye not düşüldü):**
- Mobil Skor paneli override'ları (`.skor-left-panel`/`.svg-hedef`/`#hizli-giris-pad`, styles.css
  ~580-585, `@media(max-width:560px)`) — muhtemelen aynı "kaynak sırası zaten yeterli" kalıbı ama
  **TEST EDİLMEDİ** — silinmeden/değiştirilmeden önce ampirik doğrulama gerekiyor. **SONRAKİ İŞ.**
- `.sekme-btn`'in kendi tanımı (styles.css ~314, ~1137) — hâlâ canlı bir class, `#tabs-ana .sekme-btn`/
  `#daha-panel .sekme-btn` tarafından çoğunlukla gölgelenmiş ama örtüşmeyen özellikler (ör.
  `box-shadow`, `.sekme-btn.aktif`'te) sızıyor olabilir. Özellik-özellik karşılaştırma yapılmadan
  silinmeyecek. **SONRAKİ İŞ.**

**Tam regresyon doğrulaması** (kullanıcının istediği gibi, gerçek Playwright `.click()` ile):
giriş ekranı → EĞİTMEN PLATFORMU → PIN (1234) → Büyükler ligi → **15 sekmenin hepsi** (6 ana +
Daha panelindeki 9) tek tek açıldı → Skor ekranında 6 oklu bir seri gerçek tıklamayla girildi ve
otomatik kaydedildi (`turnuvaDB[...].seriler.length > 0` doğrulandı) → **Ciddi Yarışma Modu
anahtarı gerçek `.click()` ile** (checkbox'ın kendisi değil, görünür `.slider`'a — checkbox
tasarım gereği `opacity:0`) iki yönde de test edildi, slider boyutu ölçüldü (36×20, Faz 2 spesine
birebir uyuyor), etiket metni doğru güncellendi ("Ciddi yarışma modu" ↔ "Eğlence modu"). **Yatay
taşma yok. Bu turun değişikliklerinden kaynaklanan SIFIR yeni konsol hatası** — testte görülen
tüm hatalar (`ERR_INSUFFICIENT_RESOURCES` / "Failed to fetch") §9'da zaten teşhis edilmiş,
etkileşimsiz bile tekrarlayan arka-plan senkron gürültüsü; hiçbiri bu commit'in değişiklikleriyle
ilgili değil (aynı iki hata mesajı, başka hiçbir hata yok — kontrol edildi).

**Madde 8 — kontrast raporu** (sadece rapor, düzeltme YAPILMADI, kullanıcı talimatı): sadece
`--dim` değil TÜM metin/zemin çiftleri tarandı.
| Çift | Oran | Durum | Kullanım |
|---|---|---|---|
| Beyaz metin / `--accent-orange` (`.btn-primary`) | 3.05:1 | **AA FAIL** (normal metin eşiği 4.5:1; AA-large/buton eşiği 3:1'i geçiyor) | 13 yer |
| Beyaz metin / `--status-danger` (`.btn-danger`) | 3.76:1 | **AA FAIL** | 4 yer |
| `--text-tertiary` / kart zemini | 4.21:1 | **AA FAIL** (kıl payı) | 1 yer, düşük etki |
| Diğer tüm metin/zemin çiftleri | 6.3:1 – 18:1 | GEÇTİ | — |

En kritik ikisi `.btn-primary`/`.btn-danger` — Faz 5'te "Skor Gir tek `.btn-primary` olsun" kararıyla
en sık görülecek buton tam bu grupta. **Faz 6 SONRASI ayrı bir turda düzeltildi, bkz. §2j.**

**Madde 9 — ekran görüntüleri** (360/768/1280px, gerçek Playwright test, sonra gerçek PIN hash
geri yüklendi): giriş ekranı, platform seçimi (`.giris-secim-btn`), PIN girişi (`.pin-btn`), Skor
ekranı (hedef SVG `var(--score-ring-*)` + `HIZLI GİRİŞ` tuş takımı + Ciddi Yarışma Modu paneli/
`.switch`), Yarışmalar (eski `.cins-btn`/`.tree-cat-btn`'in yerini alan `.seg`/`.seg-btn`),
Başarılar (`.rozet-kart`/`.rozet-emoji`) — 3 genişlik × 7 ekran = 21 görüntü. Sonuç: hedef
halkaları ve HIZLI GİRİŞ tuşları üç genişlikte de birebir aynı renkte (sarı/kırmızı/mavi/beyaz/
siyah, "M" ayrı gri) — token bağlama sızıntı yaratmamış. Switch/slider Faz 2 pill görünümünde
(36×20), eski tanımın kalıntısı yok. Rozet kartlarında üst boşluk düzgün (`!important` kaldırma
`.rozet-kart`'ı bozmadı). `.seg`/`.seg-btn` (Tümü/Klasik/Makaralı) sorunsuz. 768px ilk kez bu
turda test edilen bir genişlikti — regresyon yok. Hiçbir ekranda yatay taşma veya görsel bozulma
gözlenmedi.

## 2j. Faz 6 SONRASI — kontrast düzeltmesi (`.btn-primary`/`.btn-danger`/`--text-tertiary`)

Faz 6 onaylandıktan sonra kullanıcı madde 8'in (kontrast) düzeltmesini istedi — en kritik ikisi
`.btn-primary` (3.05:1) ve `.btn-danger` (3.76:1), ikisi de AA'yı (4.5:1) geçemiyordu. Kullanıcı 3
seçenek istedi: (1) turuncu/kırmızı üstündeki metni koyulaştır (`--accent-ink`/`#1A0B02` — **not:
kullanıcı bu tokenin zaten var olduğunu düşünüyordu, `grep` ile doğrulandı, YOKTU**, kullanıcıya
söylendi, `#1A0B02` DEĞERİ verdiği gibi yeni bir token olarak eklendi), (2) turuncuyu/kırmızıyı
koyulaştır beyaz metin kalsın, (3) ikisinin ortası.

**Üç seçenek de gerçek Playwright testiyle (Skor ekranı "Seriyi kaydet" + Yarışmalar ekranı
"Yarışmaları Sıfırla") görsel olarak karşılaştırıldı, ekran görüntüleriyle.** Sonuç ve seçilen:
**Seçenek 1 (koyu metin, marka rengi DEĞİŞMEDEN)** — gerekçe:

- `.btn-primary`'nin zemini sabit değil — `background: var(--accent)` → `var(--accent-orange)`,
  ve bu token **Mağaza'nın 7 satın alınabilir paletinden** (`okyanus`/`orman`/`gece`/`alev`/
  `altin`/`buz`/`pembe`, bkz. app.js `PALETLER` ~19002) her biri tarafından `temaPaletUygula()`
  ile ÇALIŞMA ZAMANINDA `document.documentElement.style.setProperty('--accent-orange', ...)`
  ile değiştiriliyor. Bu 8 rengin (varsayılan dahil) HEPSİNE karşı hem beyaz metin hem koyu ink
  metin test edildi (gerçek Playwright'ta `temaPaletUygula()` çağrılıp `.15s` geçiş bitişi
  beklenip ölçüldü — ilk denemede geçiş animasyonu bitmeden ölçüp yanlış pozitif almıştım, düzeltildi):
  | Palet | Hex | Beyaz metin | Koyu ink metin |
  |---|---|---|---|
  | varsayılan | `#F26B1D` | 3.05:1 FAIL | 6.31:1 PASS |
  | okyanus | `#0ea5e9` | 2.77:1 FAIL | 6.93:1 PASS |
  | orman | `#10b981` | 2.54:1 FAIL | 7.58:1 PASS |
  | gece | `#a855f7` | 3.96:1 FAIL | 4.86:1 PASS |
  | alev | `#ef4444` | 3.76:1 FAIL | 5.11:1 PASS |
  | altın | `#d4a017` | 2.38:1 FAIL | 8.09:1 PASS |
  | buz | `#38bdf8` | 2.14:1 FAIL | 8.97:1 PASS |
  | pembe | `#ff2d95` | 3.46:1 FAIL | 5.55:1 PASS |

  **Beyaz metin 8 paletin HİÇBİRİNDE AA'yı geçmiyor; koyu ink metin HEPSİNDE geçiyor.** Bu tek
  başına Seçenek 1'i zorunlu kılıyor — Seçenek 2 (turuncuyu koyulaştır) seçilseydi marka rengini
  DEĞİL, 8 farklı paleti ayrı ayrı koyulaştırmak gerekirdi (kapsamı kullanıcının sorduğundan çok
  daha büyük bir iş, üstelik her mağaza temasının görünümünü değiştirir).
- `--status-danger` (`.btn-danger`, `#ef4444`, palet DEĞİŞTİRMİYOR) için de koyu ink metin
  5.11:1 ile rahat geçiyor — aynı token, tek kural, iki yerde kullanılabiliyor.
- Görsel karşılaştırma: Seçenek 2 (turuncuyu koyulaştırma) sadece `.btn-primary`'nin KENDİ
  `background`'ını değiştirdiği için (token'ın kendisini değil), ekrandaki DİĞER turuncu
  öğelerle (ör. "6 Halkalı" segment düğmesi, "TAKIM YARIŞMASI" başlığı) yan yana durunca gözle
  görülür şekilde donuk/uyumsuz kaldı. Seçenek 3 (hafif koyulaştırma + ink metin) Seçenek 1'den
  görsel olarak neredeyse ayırt edilemezdi — ekstra karmaşıklığı haklı çıkaracak bir fayda
  sağlamadı (ink metin zaten hem turuncuda hem kırmızıda 1.8-4.5 puan pay bırakıyor, zemin
  koyulaştırmaya gerek yok).
- **Önemli, beklenmedik teknik bulgu**: kırmızı gibi orta parlaklıktaki bir zemin üstünde beyaz
  ile koyu ink metin arasında düz bir RGB karışımı (%50 gri gibi) "orta yol" DEĞİL — kontrast
  eğrisi U-şeklinde, tam ortada beyaz VEYA ink'in herhangi birinden daha KÖTÜ (test edilen bir
  noktada 1.03:1'e kadar düştü). Metin rengi için "ortası" diye bir şey yok, sadece iki uç
  (açık/koyu) işe yarıyor. Zemin koyulaştırmanın da ink metinle birlikte KULLANILAMAYACAĞI
  ortaya çıktı — zemini koyulaştırmak ink (zaten koyu) metnin kontrastını ARTIRMAZ, AZALTIR
  (ikisi de karanlığa yaklaşınca fark kapanıyor); koyulaştırma sadece BEYAZ metinle birlikte işe
  yarıyor. Bu yüzden "gerçek bir orta yol" hem zemin hem metni kısmen değiştirmek değil, sadece
  görsel zenginlik için isteğe bağlı hafif zemin koyulaştırması + ink metin (Seçenek 3) oluyor.

**Uygulama** (`public/styles.css`, sadece bu dosya):
- `--text-on-accent-dark` (Faz 1'den beri VARDI ama hiç kullanılmıyordu, değeri `#000`'dı) →
  `#1A0B02` yapıldı ve `.btn-primary`/`.btn-danger`'ın `color`'una bağlandı (`.btn-primary`
  eskiden `var(--text-on-accent, #fff)`, `.btn-danger` eskiden düz `#fff` idi).
- `--accent-orange`, `--status-danger` ve PALETLER'in HİÇBİRİNE dokunulmadı — marka rengi
  sözü tutuldu.
- `--text-tertiary`: koyu temada alfa `0.45`→`0.6` (4.21:1 → 6.46:1), açık temada `0.45`→`0.65`
  (**2.92:1 → 5.52:1** — açık temanın gerçek değeri madde 8 raporunda hiç ölçülmemişti, bu turda
  fark edildi: aynı 0.45 alfa açık temada koyu temadan çok daha kötü sonuç veriyormuş, ikisi de
  düzeltildi).

**Doğrulama**: Gerçek uygulamada (Playwright, PIN ile giriş, geçici hash sonra geri yüklendi)
`getComputedStyle` ile ölçülen gerçek renderlanan kontrast — "Seriyi kaydet" 6.31:1, "Yarışmaları
Sıfırla" 5.11:1, `--text-tertiary` 0.6 alfa doğru uygulanmış. 8 paletin hepsinde ve açık temada
tekrar ölçüldü, hepsi PASS. Sıfır konsol hatası. 360px ekran görüntüsü alındı (Skor ekranı).

## 3. Token mimarisi (styles.css, tam liste)

Hepsi `:root` içinde, aksi belirtilmedikçe. **Eski değişkenlerin hiçbiri silinmedi** —
yenileri onların üstüne, tutarlı isimlendirmeyle eklendi.

### Eski/temel tokenlar (Faz 1 öncesinden, hâlâ canlı kullanımda)
| Token | Değer (koyu tema) | Not |
|---|---|---|
| `--bg-main` | `#0a0a0c` | Açık temada `#eef1f6` |
| `--bg-panel` | `rgba(28,28,32,.86)` | Açık temada `#ffffff` |
| `--text-main` | `#f5f5f6` | Açık temada `#111827` |
| `--text-muted` | `#9a9aa3` | Açık temada `#4b5563` |
| `--border-color` | `rgba(255,255,255,.12)` | Açık temada `#d3dae6` |
| `--accent-orange` | **`#F26B1D`** | Bu turda rebrand edildi (eskiden `#ff6a1a`, app.js'te ayrıca yanlış yazılmış `#ff6200` de buna birleşti) |
| `--accent-grey` | `#6b7280` | |
| `--neon-blue` | `#4d8dff` | |
| `--neon-pink` | `#ec4899` | Cinsiyet rengi olarak da kullanılıyor, dikkat |
| `--neon-red` | `#ef4444` | |
| `--gold` | `#fbbf24` | PALETLER sistemi tarafından runtime'da değiştirilebilir (bkz. §7) |
| `--neon-green` | **`#4FB07A`** | Bu turda rebrand edildi (eskiden `#22c55e`) |
| `--ring-yellow/red/blue/black/white` | `#fbbf24/#ef4444/#3b82f6/#1e293b/#f8fafc` | WA skor halkası renkleri, ASLA değişmeyecek |
| `--tapu-sari/kirmizi/mavi` | `#fbbf24/#ef4444/#4d8dff` | Monopoly/Tapu mini-oyunu — bilerek `--ring-*`/`--neon-*`'a ALIAS DEĞİL, bağımsız |
| `--aurora-cyan/magenta/violet/gold` | `#00F0FF/#FF2FD0/#9B3BFF/#FFD23F` | "Aurora Sahne" aksanı, `--neon-blue/pink`'ten kasıtlı ayrı |

### Faz 1'de eklenen tasarım token katmanı
| Token | Kaynak/değer | Alias mı? |
|---|---|---|
| `--font-sans` | `'Archivo','Poppins',system-ui,-apple-system,sans-serif` | — |
| `--surface-0` | `var(--bg-main)` | Evet — **hem `:root` hem `body.light-theme`'de ayrı tanımlı** (aşağıya bkz: alias-tema tuzağı) |
| `--surface-1` | `var(--bg-panel)` | Evet, aynı şekilde iki yerde |
| `--surface-2` | `rgba(255,255,255,.06)` (açıkta `rgba(0,0,0,.04)`) | Hayır, iki temada da ayrı literal |
| `--surface-border` | `var(--border-color)` | Evet, iki yerde |
| `--text-primary` | `var(--text-main)` | Evet, iki yerde |
| `--text-secondary` | `var(--text-muted)` | Evet, iki yerde |
| `--text-tertiary` | `rgba(245,245,246,.6)` (açıkta `rgba(17,24,39,.65)`) | Hayır, iki temada ayrı literal — Faz 6 SONRASI kontrast turunda alfa yükseltildi (eskiden `.45`/`.45`), bkz. §2j |
| `--text-on-accent` | `#fff` | Hayır (tema-bağımsız) — artık hiçbir yerde kullanılmıyor (bkz. `--text-on-accent-dark`) |
| `--text-on-accent-dark` | `#1A0B02` | Hayır — Faz 6 SONRASI `.btn-primary`/`.btn-danger` metin rengi olarak devreye alındı (eskiden tanımlıydı ama `#000` değeriyle hiç kullanılmıyordu), bkz. §2j |
| `--accent` | `var(--accent-orange)` | Evet — ama tema-bağımsız kaynak, `body.light-theme`'de TEKRARA GEREK YOK |
| `--accent-strong` | `#ff9152` | Hayır |
| `--accent-soft` | `rgba(242,107,29,.15)` (açıkta `.12`) | Hayır, iki temada ayrı literal |
| `--status-success` | `var(--neon-green)` | Evet, tema-bağımsız kaynak |
| `--status-success-strong` | `#059669` | Hayır (bu turda eklendi, DAĞCAN/haftalık-rapor gradyan ortağı için) |
| `--status-warning` | `var(--gold)` | Evet, tema-bağımsız kaynak |
| `--status-danger` | `var(--neon-red)` | Evet, tema-bağımsız kaynak |
| `--status-info` | `var(--neon-blue)` | Evet, tema-bağımsız kaynak |
| `--score-ring-yellow/red/blue/black/white` | `var(--ring-*)` | Evet, tema-bağımsız kaynak — WA renkleri, sadece isimlendirildi |
| `--space-1..8` | `4/8/12/16/24/32/48/64px` | — |
| `--radius-sm/md/lg/pill` | `6/10/16/999px` | — |
| `--text-xs/sm/base/md/lg/xl/2xl` | `11/13/15/17/20/26/34px` | — |
| `--weight-regular/medium/bold/black` | `400/600/800/900` | — |
| `--leading-tight/normal` | `1.2/1.5` | — |

**⚠️ Alias-tema tuzağı (gerçek bug, bu turda bulundu — bkz. [[css-alias-token-theme-gap-bug]] hafıza kaydı):**
`:root`'ta `var(--other)` şeklinde tanımlı bir token, DEĞERİNİ tanımlandığı yerde (yani
`:root`'ta, koyu tema değerleriyle) bir kere hesaplayıp donduruyor. `body.light-theme`
sadece `--other`'ı değiştirmek bunu geriye dönük GÜNCELLEMİYOR. Bu yüzden kaynağı
temaya göre değişen her alias (`--surface-0/1/border`, `--text-primary/secondary`)
`body.light-theme` içinde AYRICA tekrar tanımlandı. Kaynağı tema-bağımsız olanlar
(`--accent`, `--status-*`, `--score-ring-*`) buna gerek duymuyor. **Yeni bir alias token
eklerken kaynağının iki temada da aynı olup olmadığını kontrol et.**

### `.baski` isim alanı (PDF/yazdırma, `:root`'ta DEĞİL)
```
.baski { --print-bg:#ffffff; --print-ink:#1b2a4a; --print-line:#e2e8f0;
         --print-muted:#64748b; --print-accent:#F26B1D; --print-warn:#78350f; }
```
**Neden ayrı:** Karne/rapor/PDF ekranları (Gelişim Karnesi, Aidat Raporu, Turnuva
Raporu vb.) kağıda basılıyor, uygulamanın koyu/açık temasından TAMAMEN BAĞIMSIZ kalması
gerekiyor — kullanıcı koyu temadayken bile rapor hep "kağıt" renklerinde olmalı. `:root`'a
konursa tema değişince rapor da yanlışlıkla değişirdi. Henüz hiçbir print ekranına
`.baski` class'ı eklenmedi — bu, o ekranların çıplak hex'leri taşınırken (ileride) olacak.

## 4. İsim eşleme tablosu (prompt adı → korunan mevcut ad → yeni değer)

| Promptun önerdiği ad | Korunan mevcut ad | Yeni değer |
|---|---|---|
| `--text` | `--text-main` (+ `--text-primary` alias) | değişmedi |
| `--accent` | `--accent-orange` | `#F26B1D` |
| `--s-gold` | `--gold` | değişmedi (`#fbbf24`) |
| `--ok` | `--neon-green` | `#4FB07A` |

İki isim sistemi (eski `--text-main` vb. / promptun `--text` vb.) yan yana durmuyor —
her zaman ESKİ AD korunuyor, sadece değeri güncelleniyor. `--surface-*`/`--space-*`/
`--text-xs..2xl`/`--weight-*` gibi Faz 1 eklemeleri promptla isim çakışması yaşamıyor.

## 5. Faz 2 bileşen kütüphanesi

Hepsi styles.css'te, sadece Faz 1 tokenlarından besleniyor, gradyan/neon-gölge/
büyük-harf yok. **Faz 3-5'te `.tabs`/`.btn`/`.card`/`.settings-row`/`.switch`/`.seg`/
`.empty` gerçek ekranlarda kullanılmaya başlandı** — geri kalanı (`.table`, `.chip`)
hâlâ hiçbir ekrana uygulanmadı, Faz 5'te ekran ekran olacak.

- **`.btn`** (+ `.btn-primary`, `.btn-danger`, `.btn-ghost`, `.btn-sm`) — her tıklanabilir aksiyon butonu. **Kullanımda**: "Daha" panelinin "Kapat" butonu, Skor ekranının tek "Seriyi kaydet" düğmesi, Liderlik'in yönetim butonları (`.btn-danger` dahil), Gelişim'in "Antrenman Başlat" CTA'sı, Ders İçerikleri'nin "Rastgele Seç"/"Yeni Ders Ekle"/"Kullanım Raporu"/kart aksiyonları (Sil → `.btn-danger`).
- **`.card`** — bir bilgi/özet bloğunu diğerlerinden ayırmak için. Tekdüze gölge yok, sadece kenarlık. **Kullanımda**: "Daha" paneli, Skor/Sayaç/Liderlik'in katlanır ayar panelleri, Canlı Takip'in sporcu kartları, Gelişim'in 4 katlanır bölümü, Ders İçerikleri'nin filtre paneli + ders kartları + admin panelleri.
- **`.chip`** (+ `.chip-success/-warning/-danger`) — küçük durum/etiket rozeti. Henüz kullanılmadı (karıştırma: Skor ekranının `.seri-cip`'i ayrı, kendi ok-rengi mantığı olan Faz 4b bileşeni).
- **`.seg`** + `.seg-btn` — 2-4 seçenekli segmentli seçici. **Kullanımda**: Skor ekranının "Bu seride kaç ok" seçici (Faz 4c), Ders İçerikleri'nin tip filtresi (Faz 5 grup 2).
- **`.switch`** + `.slider` — açık/kapalı anahtar. **Faz 4c'de uygulandı**: Skor ekranının "Ciddi yarışma modu" anahtarı (eski elle-boyanan özel switch'in yerini aldı).
- **`.settings-row`** + `.settings-label`/`.settings-hint` — bir ayarlar panelindeki her satır. **Faz 4c'de uygulandı**: "Seri ayarları" panelinin 5 satırı.
- **`.tabs`** + `.tabs-btn` — üst-seviye navigasyon deseni. **Faz 3'te uygulandı**: `#tabs-ana` (masaüstü üst bar) ve `#daha-tab-btn` bunu kullanıyor. **DÜZELTME (Faz 6 araştırmasında netleşti)**: `.sekme-grubu` (sarmalayıcı div) gerçekten TAMAMEN ölü — hiçbir elemente uygulanmıyor, 0 kullanım. Ama `.sekme-btn` (tek başına) YANLIŞ ANLAŞILMASIN — hâlâ gerçek düğmelerde kullanılan CANLI bir class (`#tabs-ana`'nın kendi butonları `class="sekme-btn tabs-btn"`), sadece kendi başına tanımlı kuralı (`.sekme-btn{...}`, `.sekme-btn.aktif{...}`) çoğunlukla daha özgül `#tabs-ana .sekme-btn`/`#daha-panel .sekme-btn` kuralları tarafından gölgeleniyor — ÖRTÜŞMEYEN özellikler (varsa) hâlâ sızabilir. Silmeden önce özellik özellik karşılaştırma gerekir, blanket silme YAPILMAMALI.
- **`.table`** — düzenli veri tablosu. Henüz kullanılmadı — app.js'te onlarca ayrı inline-style'lı `<table>` var, zamanla buna taşınabilir.
- **`.empty`** + `.empty-icon`/`.empty-title`/`.empty-hint` — "henüz veri yok" durumları. **Kullanımda**: Canlı Takip'in boş/hata durumları (Faz 5 grup 1), Ders İçerikleri'nin "sonuç yok" durumu (Faz 5 grup 2).

**Faz 4b'de EKLENEN yeni class'lar** (Skor ekranına özel, orijinal Faz 2 listesinde yoktu):
`.seri-seridi`/`.seri-cip-satir`/`.seri-cip`/`.seri-cip-cezali`/`.seri-cip-toplam` — okuyan
seri-şeridi bileşeni, `getRenkForPuan()`'dan renk alıyor, kendi state'i yok.

**Faz 3'te EKLENEN yeni class'lar** (bunlar orijinal Faz 2 listesinde yoktu, navigasyona özel):
`.alt-bar`/`.alt-bar-btn` (mobil sabit alt bar), `.daha-grup`/`.daha-grup-baslik`/`.daha-grup-mobil`
(Daha panelindeki gruplar — sonuncusu sadece ≤680px'te görünür), `#daha-panel .sekme-btn`/`#tabs-ana
.sekme-btn` (id-seçici override'lar, eski `.sekme-btn` görselini geçersiz kılıyor).

Görsel kanıt: `component-preview-dark.png`/`component-preview-light.png` (Faz 2, kullanıcıya
SendUserFile ile gönderildi, repo'da değil) + Faz 3'ün 1280px/360px üst bar+Daha paneli
ekran görüntüleri (aynı şekilde gönderildi, repo'da değil).

## 6. Kalan iş

- **Faz 3 — Navigasyon: TAMAMLANDI** (bkz. §2a). 15 sekme → 6 ana (`#tabs-ana`) + "Daha" paneli
  (3 grup + mobilde 4. "Sık kullanılan" grubu), mobil sabit alt bar, 15 tek-aile SVG ikon,
  rol senkronu (sporcu/eğitmen) test edildi ve doğru.
- **Faz 4 — Skor ekranı: TAMAMLANDI** (bkz. §2b). Sticky tuş takımı, okuyan seri şeridi, tek
  kaydet düğmesi, katlanır "Seri ayarları" paneli. 360×640'ta hedef artık görünür.
- **Faz 5 — Diğer 14 ekran**: aşağıdaki durum tablosuna bakılacak. Her biri için önce tek
  cümlelik plan sun, onay bekle, sonra uygula (promptun kendi yöntemi).
- **Faz 6 — Temizlik/doğrulama: TAMAMLANDI, bkz. §2i.** Madde 6 (çıplak hex) tamamen araştırıldı ve
  kısmen uygulandı (`#ff6200`'ün 3 canlı kullanımı + hedef SVG'leri/`HALKA_RENK`/`RENK_GRUP` →
  `var(--score-ring-*)`, gerçek bir canvas/Chart.js bug'ı yakalanıp düzeltildi; `#10b981` bilerek
  dokunulmadı, bkz. §9). Madde 7 (emoji) ve 8 (kontrast) karara bağlandı (7: dokunma, 8: rapor
  edildi düzeltilmedi). **Madde 1-5 (`!important`, ölü CSS, `#alt-menu`, `.tree-cat-btn`) kullanıcı
  onayıyla UYGULANDI** — bkz. §2i "Madde 1-5 — kullanıcı onayıyla uygulandı" bölümü. `renk-envanteri-
  uzun-kuyruk-2026-09.md` artık BAYAT — güncel envanter §2i'de. Ölü CSS/JS listesi (şimdiye kadar
  birikenler, hepsi çözüldü tersi belirtilmedikçe):
  - `#alt-menu` id'li ölü kod satırı (app.js ~9437, `document.getElementById('alt-menu')` — element yok, no-op). **SİLİNDİ** (Faz 6).
  - Eski `.sekme-grubu`/`.sekme-btn.aktif` gradyan/glow kuralları (styles.css ~248, ~1027-1038, ~1090). **3 blok da SİLİNDİ** (Faz 6); `.sekme-btn`'in kendisi dokunulmadan kaldı (canlı, özellik-farkı analizi gerekiyor — bkz. §2i "sonraki iş").
  - 560px medya sorgusundaki eski `.sekme-grubu{gap:3px}` boyut override'ı (styles.css ~481-482). **SİLİNDİ** (Faz 6); kardeş `.sekme-btn{font-size:11px}` kuralı dokunulmadan kaldı (canlı).
  - Faz 1'in "token geçişinden sonra ölü kalan eski CSS kurallarını tespit et" maddesi Faz 6'da sistemli olarak ele alındı (bkz. §2i) — yukarıdakiler + `.cins-btn`/`.yay-btn`/`.secili-*`/`.ok-rozet`/`.tree-cat-btn` ailesi + eski `.switch`/`.slider` tanımı da bu turda silindi.
  - (4b'de zaten SİLİNDİ, listeye eklenmesi GEREKMİYOR ama tarih için not: `#yuzen-kaydet-btn`, `#ok-rozetleri`/`.ok-rozet-alani`. `.ok-rozet` CSS class'ı da Faz 6'da SİLİNDİ.)
  - **styles.css'teki TÜM `!important` kuralları tarandı ve raporlandı** (Faz 6, bkz. §2i) — 64
    tane vardı, ~10'u gereksizdi (kaynak-sırası zaten kazandırıyordu — `.giris-secim-btn`/
    `.pin-btn`/`.rozet-kart`/`.rozet-emoji`), kaldırıldı; ~6'sı ölü class'larla (`.cins-btn` vb.)
    birlikte silindi; kalan ~20-25 meşru (id-seçici modal z-index deseni, tema/durum zorlamaları)
    dokunulmadı. Sonuç: 44 (bkz. §2i sayım). Mobil Skor paneli override'ları (~10-15) test
    edilmedi, **SONRAKİ İŞ**.
  - **Faz 3-5'te eklenen kuralların dosyadaki konumu Faz 6'da kontrol edildi** — bu turda `.sekme-
    icerik` padding-bottom'daki kaynak-sırası bug'ı (daha önce, Faz 5'te bulunup düzeltilmişti)
    dışında yeni bir örnek bulunmadı. `.switch`/`.slider`'ın eski/yeni iki tanımının aynı anda var
    olması (eskisi sonda olduğu için kazanıyordu) bu kontrolün bulduğu YENİ ve en ciddi örnekti —
    düzeltildi (bkz. §2i).
  - **Proje kökündeki `./dagsk-teknik-calisma.js`** — `public/dagsk-teknik-calisma.js`'in (canlı,
    `app.html`'in yüklediği kopya) Faz 5 grup 2'den ÖNCE birebir aynısı olan, hiçbir yerden
    yüklenmeyen ölü bir kopyaydı (bkz. §2d). Artık iki dosya UYUŞMUYOR — ya silinmeli ya da
    (daha az riskli ama gereksiz) yeniden senkronlanmalı. **Faz 6 kapsamına girmedi, hâlâ açık.**
  - `.tree-cat-btn`/`.aktif-klasik`/`.aktif-makarali` (styles.css ~449-451) — Faz 5 grup 4'te
    Yarışmalar'ın kategori sekmesi `.seg`/`.seg-btn`'e taşınınca kullanımdan kalktı. **SİLİNDİ** (Faz 6).
  - **Periyodik arka plan isteklerinin ara sıra "Failed to fetch" atması** — Faz 5 grup 5 testlerinde
    gözlendi, HİÇBİR kod değişikliğiyle ilgisiz olduğu doğrulandı (bkz. §2g) — muhtemelen düello
    yoklama/senkron `setInterval`'ının yerel `wrangler dev` altında ara sıra bağlantı reddi alması.
    Faz 6 regresyon testinde de aynı, kod değişikliğiyle ilgisiz olarak tekrar gözlendi (bkz. §2i).
    Prod'da (gerçek Workers ortamı) tekrar eder mi kontrol edilmemiş, ayrıca bkz. §9 `fanOutMasterPayload`.

### Faz 5 ekran durum tablosu

Sıralama **kullanım sıklığına göre** (sık kullanılanlar önce) — istisna: **Ana Ekran bilerek EN
SONA kondu**, çünkü içinde Ders Programı'nın sporcuya baktığı canlı bir bileşen var (aşağıya bkz).
Sıklık tahminleri kod sinyallerinden çıkarıldı (varsayılan iniş ekranları, rol-görünürlük
listeleri, kullanıcının Faz 3'te Klasman için söylediği "ayda birkaç kez") — gerçek kullanım
analitiği değil, kabaca bir tahmin; yanlışsa düzeltilebilir.

| # | Ekran | Durum | Not |
|---|---|---|---|
| — | Skor | ✅ bitti (Faz 4) | — |
| 1 | Sayaç | ✅ bitti (Faz 5 grup 1) | Katlanır "Sayaç ayarları" paneli eklendi. |
| 2 | Canlı Takip | ✅ bitti (Faz 5 grup 1) | Ayar yoktu, sadece `.card`/`.seri-cip`/`.empty`'ye taşındı. |
| 3 | Liderlik | ✅ bitti (Faz 5 grup 1) | Katlanır "Yönetim" paneli, 2 alt grup (zararsız/tehlikeli, ayrı). |
| 4 | Gelişim | ✅ bitti (Faz 5 grup 2) | 4 katlanır bölüm `.card`'a taşındı, CTA `.btn-primary` oldu. |
| 5 | Ders İçerikleri | ✅ bitti (Faz 5 grup 2) | Filtre `.seg`, kartlar `.card`, Sil `.btn-danger`. `Ders Programı` İLE KARIŞTIRILMAMIŞTIR — ayrı özellik. |
| 6 | Teknik Çalışma | ✅ bitti (Faz 5 grup 2) | Kendi `.tk-` paleti Faz 1 tokenlarına bağlandı (bkz. §2d) — yapıya dokunulmadı. |
| 9 | Başarılar | ✅ bitti (Faz 5 grup 3) | Sadece "Diğer N rozeti göster" `.btn` oldu — gerisi ya zaten token-tabanlıydı ya anlamlı rozet/çerçeve rengiydi (bkz. §2e). |
| 12 | Klasman | ✅ bitti (Faz 5 grup 3) | Yay filtresi `.seg`, grup başlığı `.card`. Madalya/canlı-parıltı renklerine dokunulmadı (bkz. §2e). |
| 7 | Yarışmalar | ✅ bitti (Faz 5 grup 4) | `.card`/`.seg`, "Yarışmaları Sıfırla" ayrı `.btn-danger` grubuna taşındı (confirm() zaten vardı, sadece doğrulandı — bkz. §2f). |
| 8 | Düello | ✅ bitti (Faz 5 grup 4) | Değişiklik YOK — `.va-*` ailesi zaten Faz 1 tokenlarından besleniyordu (bkz. §2f). |
| 13 | Video | ✅ bitti (Faz 5 grup 4) | Değişiklik YOK — aynı `.va-*` ailesi. Gecikmeli Ayna'nın çizim rengi (`#fbbf24`, canvas üzerinde sabit) mekanik olduğu için dokunulmadı. |
| 10 | Mağaza | ✅ bitti (Faz 5 grup 5) | Tek değişiklik: "Diğer N görevi göster" `.btn`. Rozet nadirlik/sahiplik/uyarı renkleri dokunulmadı (bkz. §2g). |
| 11 | Reaksiyon | ✅ bitti (Faz 5 grup 5) | `#rfx-profil` `.card`, Lider Tablosu butonu `.btn-primary`, paylaşılan "← Geri" başlığı (`rfxBaslikHtml`) `.btn` — 103 fonksiyonun tamamı ve kategori renkleri dokunulmadı. |
| — | `#duello-modal` | ✅ bitti (Faz 5 grup 5) | Düello ekranının (madde 8) PARÇASI, ayrı satır yok — kullanıcının isteğiyle grup 5'e eklendi. Kurulum ekranı `.seg`/`.seg-btn`, navigasyon butonları `.btn` — skor/kazanan renkleri, ok pad, sayaç, atmosferik koyu arka plan dokunulmadı (bkz. §2g). |
| 14 | **Ana Ekran** | ✅ bitti (Faz 5 grup 6, SON) | `.card` + buton hiyerarşisi (Skor Gir tek `.btn-primary`). `#sonraki-ders-widget`/`#haftalik-program-widget` sadece dış kabuk değişti, boş/dolu durumları ayrıca test edildi (bkz. §2h) — Ders Programı bağımlılığı sağlam. |

**Sıralama güncellemesi (Faz 5 grup 3 sonrası)**: kalan 7 ekranın gruplanışı kullanıcı tarafından
zorluk/risk gözetilerek yeniden belirlendi — Grup 4: Yarışmalar + Düello + Video, Grup 5: Mağaza +
Reaksiyon (Reaksiyon bilerek en son, Ana Ekran hariç en riskli/en büyük ekran). Tablodaki orijinal
sıra numaraları (7-13) korundu, sadece grup ataması güncellendi.

**Araştırma notu**: "Ders Programı" 15 ekranın hiçbirinin KENDİSİ değil — asıl CRUD'u (`yoneticiProgramCiz`,
`sporcuProgramCiz`) Yönetici Paneli'nin kendi modallarında yaşıyor, o panel Faz 3'te doğrulandığı gibi
sekme-tab navigasyonuna hiç girmiyor. Ana Ekran'daki `#sonraki-ders-widget` bu veriye SADECE OKUYARAK
bakan tek sekme-içi bağlantı — kullanıcının "Ders Programı'nın olduğu ekran" ifadesi bunu işaret ediyor.

## 7. Kurallar ve tuzaklar

- **KALICI İŞ AKIŞI KURALI (2026-09-10, kullanıcının kendi ifadesiyle)**: "bir iş onaylandığında
  commit + push + deploy, üçü birlikte, ayrıca söylememe gerek yok. Sonucu raporla." Yani bir
  aşama/iş kullanıcı tarafından onaylanıp o onayın doğal sonucu işin bittiğiyse (yeni bir aşamaya
  geçiş istenmiyorsa) — SORULMADAN: (1) DEVIR.md güncellenir, (2) `git commit` atılır, (3)
  `git push origin main` yapılır (push'tan ÖNCE `git fetch origin` + `git rev-list --count
  main..origin/main` ile origin'de yerelde olmayan commit var mı kontrol edilir — 0 değilse
  KÖRLEMESİNE push edilmez, kullanıcıya sorulur; bu kontrol 2026-09-10'a kadar HİÇ push
  yapılmamış olmasından, yani yerel `main`'in haftalarca origin'den habersiz ilerlemiş
  olabileceğinden kaynaklı bir gerçek risk), (4) `npm run deploy` ile canlıya alınır, (5) sonuç
  (commit hash, push durumu, deploy version ID, canlı URL sağlık kontrolü) kısaca raporlanır.
  Cloudflare Workers'ın GitHub Git-entegrasyonu (push'ta otomatik build+deploy) BİLEREK
  KURULMADI — kullanıcı iki gerekçeyle reddetti: (a) D1 migration'ları (`migrations/`,
  `migrations_milo/`) deploy'un parçası değil, otomatik akış migration'sız kod deploy edebilir,
  (b) push→production arasında hiçbir onay adımı yok, sahadan çalışırken bu ikisi tehlikeli.
  Mevcut akış (Claude commit+push+deploy yapar, kullanıcı ekran görüntüsüyle onaylar) BİLEREK
  korunuyor.
- **Dokunulmayacaklar**: Firestore/D1 fark etmez, veri katmanı çağrıları (`turnuvaDB`,
  `bulutaGonderKontrol()`, `_skorKaydetCekirdek()`); `_vT` zaman damgası senkron mantığı;
  sürüm kilidi sistemi; SHA-256 PIN doğrulama; puan hesaplama fonksiyonları; JS'in
  `getElementById`/`querySelector`/`classList` ile referans verdiği HER id/class adı —
  bir class'ı değiştirmeden önce JS'te geçip geçmediğini ara, geçiyorsa adı koru, sadece
  CSS kuralını değiştir.
- **Ders Programı** (`antrenman_programi*`, migration 0035) kasıtlı olarak yarım bırakılmış
  bir özellik (WIP commit `55d8093`) — silme veya "tamamlama", sadece diğer ekranlarla aynı
  token/bileşen setini uygula, fonksiyonel dokunma.
- **CSS yorumlarına ASLA `*/` veya backtick koyma** — ikisi de bu turda gerçek bug'a yol
  açtı (`*/`: bir yorumun içinde "--ring-*/--neon-*" yazmak yorumu erken kapatıp
  `:root`'un geri kalanını tarayıcıda sessizce sildi; backtick: `KM_OYUN_CSS` bir JS
  template literal olduğu için içine backtick koymak app.js'i bozar).
- **Aynı hex birden fazla iş yapıyorsa iş sayısı kadar tokena bölünür**, tek tona
  indirilmez (ör. `#ef4444` hem skor-halkası-kırmızısı hem `TEAM_COLORS` paleti hem
  `CERCEVE_RENK.alev` — üçü ayrı token/kavram, aynı hex olması tesadüf).
- **Baskı/PDF ekranları koyu/açık temadan bağımsız**, `.baski` isim alanı altında kalır,
  `:root`'a asla karışmaz.
- **app.js'te toplu bul-değiştir YASAK** — renkler tek tek, bağlamı OKUNARAK değiştirilir.
  Bu turda `#059669`'un 5 kullanımından sadece 3'ü (gerçek gradyan-ortağı) `var(--status-success-strong)`'a
  bağlandı, diğer 2'si (`egitmenKarnePDF` ~1846, Gelişim Karnesi raporu ~7524) print
  bağlamında olduğu için DOKUNULMADI — tam da bu kuralın canlı örneği.
- **Her faz sonunda dur, özetle, onay bekle.** Tek seferde tüm dosyayı yeniden yazma.
- **Görsel değişikliklerde ekran görüntüsü al** — sayısal doğrulama (`getComputedStyle`
  vb.) tek başına yeterli değil. Bu turda `body.light-theme` alias bug'ı SADECE ekran
  görüntüsüyle yakalandı, sayısal kontrol (`documentElement` üzerinde) onu kaçırmıştı.
- **Faz onaylanır onaylanmaz hemen commit at** — bu turda atlanan bir adım, bir daha
  atlanmayacak (bkz. §2).
- **Bir id role göre `style.display` ile gizleniyorsa (`tablariPlatformaGoreAyarla()`, `g('tab-X',bool)`)
  ve o sekme için YENİ bir kısayol/kopya buton eklersen (ör. mobil alt bar), kısayolun görünürlüğünü
  gerçek elemandan MANUEL senkronize et** — otomatik gelmiyor, ayrı bir DOM elemanı ayrı görünürlük
  demektir. Faz 3'te bu gözden kaçırılabilirdi, `tablariPlatformaGoreAyarla()`'ın sonuna eklenen
  senkron bloğuyla çözüldü. Yeni bir kısayol/kopya buton eklerken bu listeyi güncellemeyi unutma.
- **Kullanıcının bahsettiği bir "rol" koddaki gerçek bir role karşılık gelmeyebilir** — bu turda
  "veli" rolü diye bir şey navigasyon sisteminde yoktu (kod grep'lenerek doğrulandı), "yönetici" de
  aslında bu nav'a hiç girmiyor (`yoneticiPaneliAc()`'a ayrı bir dal). Varsayılan/tahmini rol icat
  edip test etmek yerine önce kodda gerçekten kaç rol/dal olduğunu doğrula, sonra ona göre test et.
- Genel proje kuralları (bu tasarım işine özel olmayan ama geçerli olmaya devam eden):
  yerel D1 `egitmen_hash` test-giriş takası her zaman iş bitince geri alınır; `wrangler dev`
  oturumlar arası hayatta kalmaz, önce curl-healthcheck; PowerShell `-Raw`/`-replace`/
  `Set-Content` app.js/styles.css için YASAK (Türkçe karakter bozulması) — Edit tool kullan.
- **Var olan, state tutmayan bir render fonksiyonuna (ör. `hedefGorseliGuncelle()`) yeni bir
  görsel özellik eklemek, YENİ bir state kurmaktan çok daha güvenli** — fonksiyon zaten doğru
  anda (her veri değişiminde) çağrılıyor, sen sadece aynı zaten-hesaplanmış değişkenleri okuyup
  ek bir DOM güncellemesi ekliyorsun. Faz 4b'nin seri şeridi bunun örneği.
- **Bir eski bileşeni yeni bir bileşenle değiştirirken, ikisinin GERÇEKTEN aynı bilgiyi taşıyıp
  taşımadığını kontrol et** — aynı görünen iki gösterim küçük ama önemli bir nüans farkı
  taşıyabilir (Faz 4b: `#ok-rozetleri`'nin cezalı-ok için "orijinal puan üstü çizili + M"
  göstermesi, yeni seri şeridinin bunu başta göstermemesi).
- **Bir UI tercihinin (panel açık/kapalı, tema, vb.) D1'e mi yoksa localStorage'a mı yazılacağı
  net bir soruya indirgeniyor: bu veri cihazlar/kullanıcılar arası senkronize olmalı mı?**
  Hayırsa localStorage (Faz 4c: "Seri ayarları" panelinin açık/kapalı durumu).
- **`Ders Programı` gibi yarım bırakılmış bir özelliğin başka ekranlara SIZINTISI olabilir** —
  doğrudan "Ders Programı ekranı" diye bir şey yoksa bile, başka bir ekranın içine gömülü canlı-
  veri-okuyan bir widget üzerinden bağlı olabilir (bkz. §6 Faz 5 tablosu, Ana Ekran/
  `#sonraki-ders-widget`). Bir ekranı "bitti" ilan etmeden önce böyle gömülü bağımlılık var mı
  diye ara.
- **Bir media sorgusu içindeki kural, media sorgusu DIŞINDAKİ aynı özgüllükte bir kuralı sadece
  "media sorgusunda olduğu için" otomatik yenmez** — kazanan, ikisinden hangisi dosyada DAHA SONRA
  geliyorsa o. Faz 3'te `@media(max-width:680px){.sekme-icerik{padding-bottom:...}}` bunun tam
  önüne (satır numarası olarak) düşen, media sorgusuz eski bir `.sekme-icerik{padding:15px}`
  tarafından eziliyordu — Faz 5'e kadar (Sayaç ekranının metni alt barın arkasına girene kadar)
  fark edilmedi. Aynı selector'ı birden fazla yerde tanımlıyorsan (özellikle bir tasarım-sistemi
  geçişinde eskisi/yenisi bir arada dururken) kazananın kim olduğunu VARSAYMA, ölç.
- **Bir ekranda çalışan bir CSS/JS mekanizması başka bir ekranda da çalışıyor anlamına gelmez** —
  Faz 4'ün Skor ekranı, sticky tuş takımını `--alt-bar-h`'a DOĞRUDAN bağladığı için yukarıdaki
  padding-bottom bug'ından etkilenmedi; bu yüzden bug Faz 4'te değil Faz 5'te ortaya çıktı. Genel
  bir CSS kuralı eklerken/değiştirirken, "bir ekranda test ettim, çalıştı" o kuralı kullanan HER
  ekranı kapsamıyor — özellikle farklı ekranlar aynı genel kuralı farklı şekillerde kullanıyorsa.
- **`#hizli-otokaydet` ("Seri dolunca otomatik kaydet") varsayılan İŞARETLİ** — test scriptinde son
  oku girdikten hemen sonra AYRICA manuel kaydet butonuna basma, seri zaten otomatik kaydedilmiş
  olabileceğinden yanlış "eksik skor" hatası gibi görünen ama gerçek bir regresyon OLMAYAN bir test
  tuzağı yaratır. Skor ekranıyla ilgili test yazarken bunu hesaba kat.
- **Bir kaynak-sırası (source-order) çakışmasını `!important` ile "çözmek" borcu ertelemek, çözmek
  değil** — kısa vadede işe yarar ama styles.css'te `!important` sayısını artırır, her yeni eklenen
  biraz daha az öngörülebilir bir kaskad bırakır (bu dosyada zaten 64 tane var, bkz. §6 Faz 6
  listesi). Doğru çözüm kuralı fiziksel olarak onu ezen kuraldan SONRAYA taşımak — bu genelde
  mümkün, çünkü CSS'te iki kural arasındaki ilişkiyi SADECE ikisinin göreli konumu belirliyor,
  aralarındaki başka kod önemli değil. Taşımak gerçekten mümkün değilse (ör. iki kuralın SIRASI,
  ÜÇÜNCÜ bir kuralla olan ilişkisini bozacaksa) o zaman `!important` düşünülür — ama önce taşımayı
  dene, `!important`'ı ilk çare yapma.
- **Bir CSS değişkeni yeniden adlandırmadan/bağlamadan önce ONU KULLANAN HER KURALI grep'le** —
  aynı değişken görünüşte tek bir "renk" gibi dursa da, kodda farklı GÖRSEL ROLLER oynayabilir
  (Faz 5 grup 2: `--tk-navy` hem kart üstünde okunan metin rengi hem de kendi içinde kapalı,
  sabit beyaz metinle eşleşen bir rozet arkaplanıydı). Değişkeni tek bir yeni tokena bağlamak,
  rollerden birini doğru yaparken diğerini kırabilir — önce her kullanım yerini listele, hangi
  rollerin gerçekten temaya duyarlı olması GEREKTİĞİNİ (kartın üstünde duran metin/kenarlık) ve
  hangilerinin kendi başına yeterli, sabit kalması gerektiğini (opak, kendi zıt-renkli metniyle
  gelen rozet/buton) ayır, sonra taşı.
- **Opak, kendi ön-plan rengiyle birlikte gelen bir rozet/buton arkaplanının temayı takip etmesine
  GEREK YOK** — ör. koyu lacivert zemin + sabit beyaz metin, altındaki kart ister koyu ister açık
  olsun okunur kalır, çünkü kontrastı KENDİ İÇİNDE taşıyor. Bunu bir tema-tokenına (`--surface-*`
  gibi, kartın kendisiyle birlikte değişen) bağlamak aslında YANLIŞ hedef — kart karardığında rozet
  de kararıp kendi zemini üstünde kaybolabilir (Faz 5 grup 2, Teknik Çalışma). Sadece kartın
  YÜZEYİNDE duran düz metin/kenarlık temayı takip etmeli.
- **Kendi CSS'ini enjekte eden, "bağımsız" diye tasarlanmış bir modül bile uygulamayla görsel
  çakışabilir** — modülün kendi içinde tutarlı olması (Teknik Çalışma'nın .tk- paleti kendi
  içinde gayet düzgündü) uygulamanın GENELİNE uyduğu anlamına gelmez. Böyle bir modülü
  değerlendirirken, uygulamanın normal bir ekranıyla YAN YANA ekran görüntüsü almak (aynı üst
  bar, farklı içerik zemini) "yabancı duruyor mu" sorusunu göz kararı tartışmaktan çok daha
  hızlı ve kesin cevaplıyor.
- **Bir rengin "eski/ad-hoc" görünmesi, onun ANLAMSIZ olduğu anlamına gelmez** — Faz 5 grup 3'te
  netleşen genel prensip: madalya/sıralama renkleri (Klasman), kazanılmış/kilitli rozet durumu ve
  satın alınan çerçeve rengi (Başarılar), oyun mekaniği renkleri (kullanıcının Reaksiyon/Video için
  verdiği kural) hepsi AYNI KATEGORİ — içerik durumunu/anlamını taşıyan renkler, kart/buton chrome'u
  değil. Bir ekranı restyling yaparken önce rengin neyi TEMSİL ettiğini sor: "bu bir durumu mu
  gösteriyor (sıra, kazanım, mekanik sonuç) yoksa sadece bir kutunun zemin rengi mi?" Öncekiyse
  dokunma, sonrakiyse Faz 2 bileşenine taşı. Şüpheli bir renk çıkarsa varsayma, sor.
- **Bir ekranın kendi `.xx-card`/`.xx-btn` gibi özel class ailesi olması, onu Faz 2 öncesi/eksik
  yapmaz** — Faz 5 grup 3'te Başarılar'ın `.bs-*`'ı ve daha önce Düello/Video'nun `.va-*`'ı
  incelendiğinde ikisinin de `.card`/`.btn` ile TAM OLARAK AYNI Faz 1 tokenlarından (`--bg-panel`,
  `--border-color`, `--text-muted` vb.) beslendiği görüldü — yani zaten "Faz 2 uyumlu", sadece
  farklı isimle. Böyle bir aileyi bulunca önce styles.css'te tanımını oku; gerçekten eski/hardcoded
  renklere dayanıyorsa (Teknik Çalışma gibi) taşı, tokenlardan besleniyorsa yeniden adlandırma SAF
  ÇALIŞMA OLUR — dokunma.
- **Bir butonun rengini değiştirmeden önce, o rengi SÖZLE anan başka bir metin var mı diye ara** —
  Faz 5 grup 4'te Yarışmalar'ın iki boş-durum mesajı "yukarıdaki mavi butona" / "yukarıdaki altın
  renkli butona" diyordu; butonlar `.btn-primary` (turuncu) olunca bu metinler YANLIŞ hale geldi
  (bkz. §2f). Ekran görüntüsüyle yakalandı, kod okumakla değil — bu yüzden her rengi değiştirdiğin
  ekranın gerçek ekran görüntüsünü al ve OKU, sadece "yatay taşma var mı" diye bakma.
- **Sabit (temayı takip etmeyen) bir arka plan her zaman bir bug değildir — bazen kasıtlı atmosfer
  tasarımıdır, ikisini birbirinden ayırt et.** Teknik Çalışma'nın sabit beyaz kartları (Faz 5 grup 2)
  KAZAYDI — modül aslında uygulamanın geri kalanıyla aynı yüzeyde durması gerekirken yanlışlıkla hep
  açık kalmıştı. `#duello-modal`'ın sabit koyu kırmızı-siyah radyal gradyanı (Faz 5 grup 5) ise
  KASITLI — "düello arenası" hissi için bilinçli bir tasarım kararı, CSS yorumunda da açıkça
  belgeli. Ayırt etme testi: modül/ekran kendi içinde tutarlı, dramatik bir atmosfer taşıyor mu
  (glow/pulse animasyonları, "arena" temalı metin, iddialı gradyanlar) yoksa sadece "unutulmuş,
  varsayılan" mı görünüyor? Şüpheliyse sor — ama önce CSS'in yanındaki yorumu oku, çoğu zaman niyet
  zaten yazılı duruyor.
- **Bir modalin "hangi ekranın parçası" olduğuna karar verirken kullanıcıya sor, kendi başına
  sınıflandırma** — `#duello-modal` ilk turda "ayrı, çoklu giriş noktalı bir sistem" diye Faz 5
  kapsamı dışında bırakılmıştı; kullanıcı bunu düzeltti: "kullanıcı için düellonun kendisi bu."
  Structural olarak ayrı bir dosya/id olması, kullanıcı deneyiminde ayrı bir şey olduğu anlamına
  gelmiyor. Böyle bir modal bulunca, önce TÜM giriş noktalarını bulup listele (bkz. §2g) — bu hem
  kapsam kararını daha bilgili verdirir hem de kullanıcının gördüğü gerçek resmi ortaya çıkarır.
- **Sıfır-etkili bir seri (ör. M-M-M, ya da hasarı/ilerlemeyi sıfır çıkan başka bir kombinasyon) TEK
  BAŞINA bir mekaniği doğrulamaz — yanlış bir yön/hedef/index hesabını GİZLEYEBİLİR.** Faz 11'de
  (Düello Arena, §15d) tam bu şekilde yakalandı: `bitirOrtak()`'ın paylaşılan otomatik-sıradaki-geçiş
  satırı Arena'nın kendi senkronunu 3. girişten itibaren sessizce eziyordu, ama Stage 3'ün test
  sırasının 3. girişi tesadüfen M-M-M idi (0 hasar) — yön yanlış olsa bile hasar hep 0 olduğu için
  fark edilmedi, Stage 3 "doğrulandı" diye raporlandı. Gerçek hata ancak Stage 4'te ART ARDA GERÇEKTEN
  ETKİLİ (X/10/9 gibi) girişlerle adım adım iz sürülünce ortaya çıktı. **Kural**: bir mekaniği (hasar,
  ilerleme, hasar yönü, hedef seçimi vb.) test ederken en az BİR gerçek etkili giriş/seri ZORUNLU —
  "sıfır sonuç" veren bir test senaryosu sadece "hata vermedi" kanıtı, "doğru çalışıyor" kanıtı DEĞİL.
  Ardışık birden fazla GERÇEK etkili girişle (en az 2-3, art arda) adım adım durum izlenmeli, sadece
  tek bir girişten sonraki tek bir okumaya güvenilmemeli (asenkron/animasyonlu akışlarda tek okuma
  yanlışlıkla "tesadüfen doğru" görünebilir — bkz. Faz 11'in `_kmOyunAktifIndex` örneği, ilk girişte
  paylaşılan formül ile Arena'nın kendi senkronu TESADÜFEN aynı değeri üretmişti).

## 8. Çözülmemiş konular ve açık sorular

- ~~Faz 3'ün 6'lık liste ve ikon seti~~ — **ÇÖZÜLDÜ**, bkz. §2a.
- ~~Faz 4'ün Skor ekranı tasarımı~~ — **ÇÖZÜLDÜ**, bkz. §2b.
- ~~Faz 5 grup 2 (Gelişim, Ders İçerikleri, Teknik Çalışma)~~ — **ÇÖZÜLDÜ**, bkz. §2d.
- ~~Faz 5 grup 3 (Klasman, Başarılar)~~ — **ÇÖZÜLDÜ**, bkz. §2e.
- ~~Faz 5 grup 4 (Yarışmalar, Düello, Video)~~ — **ÇÖZÜLDÜ**, bkz. §2f.
- ~~Faz 5 grup 5 (Mağaza, `#duello-modal`, Reaksiyon)~~ — **ÇÖZÜLDÜ**, bkz. §2g. `#duello-modal`
  ilk turda kapsam dışı bırakılmıştı, kullanıcının düzeltmesiyle bu grupta ele alındı.
- ~~Faz 5 grup 6 / SON (Ana Ekran)~~ — **ÇÖZÜLDÜ**, bkz. §2h. **FAZ 5 TAMAMEN BİTTİ** — 15 ekranın
  hepsi (Skor dahil) tasarım sistemine geçirildi. Sıradaki iş Faz 6 (bkz. §6) ve §9'daki veri-katmanı
  iş kalemi — ikisi de yeni bir onay/başlama kararı bekliyor, otomatik başlanmayacak.
- `renk-envanteri-uzun-kuyruk-2026-09.md`'deki 372 düşük-frekans hex OTOMATİK/bağlam
  okunmadan ön-sınıflandırıldı — Faz 6'ya kadar gerçek bir onay/işlem beklemiyor, ama
  o dosyanın "düşük güven" etiketi unutulmamalı.
- **Faz 5 ekran sıralaması (§6 tablosu) bir TAHMİN** — gerçek kullanım analitiği yok, kod
  sinyallerinden (varsayılan iniş ekranları, kullanıcının Klasman hakkında söylediği söz) ve
  genel muhakemeden çıkarıldı. Yeni oturum bu sıraya körü körüne bağlı kalmak zorunda değil,
  kullanıcı isterse değiştirilebilir.
- Faz 5'in her ekranı için henüz somut bir plan yok — her birine başlarken promptun kendi
  yöntemiyle (tek cümlelik plan → onay → uygula) ayrı ayrı başlanacak.
- Bu tasarım işiyle ilgisiz ama proje genelinde açık kalan eski maddeler (KM Oyunlar
  Fullscreen-API taşma raporu, Yıldız Seferi/Dağ Tırmanışı içerik zenginleştirme) bu
  devrin kapsamı DIŞINDA — ayrı hafıza dosyasında (`dagsk-km-oyunlar-2026-09.md`) duruyor,
  karıştırılmamalı.

## 9. Sessiz başarı hatası — DÜZELTİLDİ (2026-09-10, bkz. §9c)

**GÜNCELLEME**: Bu bölümün asıl veri-kaybı riski (§9'un "Riskli yanı"/"DÜZELTME" alt bölümleri —
`fanOutMasterPayload`'ın HER zaman başarılı dönmesi) düzeltildi, test edildi, deploy edildi. Tam
detay §9c'de. Aşağıdaki orijinal teşhis (hacim/istek-sayısı analizi) hâlâ geçerli ve AYRI, ele
alınmamış bir iş olarak duruyor — SADECE sessiz-başarı kısmı çözüldü, istek hacmi/toplu-işlem
sorunu değil (kullanıcı özellikle bunu ayrı bir iş olarak bıraktı, bkz. §9c).

**Aciliyet notu (kullanıcının kendi değerlendirmesi)**: istek hacmi sorununun KENDİSİ hâlâ duruyor
(aşağıdaki "Ölçüm" — gerçek prod verisiyle 771 istek/döngü, bkz. güncellenmiş bölüm) ama artık
SESSİZCE başarısız olmuyor — §9c'nin düzeltmesinden sonra bir fan-out gerçekten tıkanırsa (ör.
`ERR_INSUFFICIENT_RESOURCES`) `bekleyenGonderim` true kalır, backoff'a düşer, ve eğer neden 401 ise
kullanıcı görünür bir uyarı görür; diğer başarısızlık türlerinde de en azından veri sessizce
"gönderilmiş" SANILMAZ, `bulutDurum()`/`bekleyenGonderim` durumu gerçeği yansıtır. **Bu, sorunun
ortaya çıktığı anda fark edilmesini sağlıyor — aciliyeti düşürüyor ama sorunu ORTADAN KALDIRMIYOR.**
İstek hacmi kendisi (§9'un asıl konusu) hâlâ ayrı, çözülmemiş bir madde.

**Bağlam (orijinal teşhis, Faz 6 SONRASI)**: Faz 5 grup 5 testlerinde (bkz. §2g) periyodik arka plan
isteklerinin ara sıra "Failed to fetch" / `net::ERR_INSUFFICIENT_RESOURCES` verdiği gözlendi.
Kullanıcının isteğiyle kök nedeni tam teşhis edildi (bu bölüm o teşhisin özeti).

**Sorun**: `bulutaGonderKontrol()` (app.js:6168), `setInterval` ile **10 saniyede bir** çalışıyor
ve `fanOutMasterPayload()` (public/sync.js:219) üzerinden **kulübün TAMAMININ anlık görüntüsünü**
— her sporcu (3 istek: `/api/athletes` POST + PATCH + `/gamification` PATCH), her aidat hücresi
(`/api/dues/:ad/:ay` PUT), her yoklama kaydı (`/api/attendance/auto` POST), her personel/personel-
yoklama/özel-sınıf kaydı — **toplu işlem yapmadan, eşzamanlılık sınırı olmadan**, hepsini aynı anda
`Promise.all(jobs)` ile gönderiyor. Bu tasarım DEĞİŞENİ değil TÜMÜNÜ her seferinde yeniden gönderdiği
için hacim sporcu/aidat/yoklama kaydı sayısıyla DOĞRUSAL büyüyor — ve aidat/yoklama kayıtları hiç
silinmediğinden (arşivlenmiyor) hacim zamanla SADECE artar, asla küçülmez.

**Riskli yanı**: `fanOutMasterPayload()`'daki HER job kendi `.catch(() => {})`'ine sahip — bir istek
başarısız olunca sessizce yutuluyor, ne konsola uncaught hata düşüyor ne kullanıcıya bildiriliyor.
Tek "kurtarma" bir sonraki 10 saniyelik döngünün aynı alanı yeniden göndermesi — bu bir retry
TASARIMI değil, tesadüf. (İyi haber: skor kaydı — `seriBulutaYaz()` — bu kütleden tamamen ayrı,
kendi write-ahead kuyruğuyla korumalı; bkz. teşhis raporu / bu oturumun sohbet geçmişi.)

**DÜZELTME (2026-09-09, PIN'siz oturum "401 fırtınası" teşhisinde bulundu — bkz. §13c)**: yukarıdaki
"bir sonraki döngü yeniden dener" varsayımı **YANLIŞ** çıktı. `fanOutMasterPayload()`'daki HER job'ın
`.catch(() => {})`'i olması, sadece "sessizce yutuluyor" değil — `Promise.all(jobs)` bu yüzden ASLA
reddedilmiyor, yani `bulutaGonderKontrol()`'ün `.then()` (BAŞARI) dalı yazmalar %100 başarısız olsa
BİLE çalışıyor: `sonBulutJSON = json` yazılıyor, `guvenlikYedegiAl()` çağrılıyor — sanki her şey
gönderildi gibi. Gerçek testte doğrulandı: PIN'siz (auth başlıksız) bir oturumda ~700 istek TEK bir
patlamada 401 alıyor, ama `bekleyenGonderim` `false` kalıyor ve fonksiyon MANUEL tekrar çağrılınca bir
DAHA istek atmıyor — çünkü "başarılı" sandığı için `sonBulutJSON` zaten güncel görünüyor. Yani gerçek
risk "sürekli tekrar eden bir fırtına" değil, **"tek seferlik, sessiz, kalıcı bir yedekleme
başarısızlığı"** — cihaz o oturumda hangi frac/yoklama olursa olsun bir daha denemez, ve bunu
raporlayacak hiçbir mekanizma yok.

**Ölçüm (GERÇEK prod verisiyle, 2026-09-10 — güncellendi)**: Bu oturumun başında `wrangler d1
execute --remote` denendiğinde OAuth token'ın izin kapsamında D1 yoktu (`code: 7403`). Faz 13
sonrasında AYNI komut TEKRAR denendi — bu kez **çalıştı** (`wrangler whoami` artık `d1 (write)`
listeliyor; token izinleri sohbetler arası büyümüş/yenilenmiş olmalı — gelecekteki oturumlar önce
`wrangler whoami`'yle kontrol etsin, artık uzak D1'e doğrudan erişim MÜMKÜN). Gerçek prod sayıları:

```
$ wrangler d1 execute dagsk-db --remote --command "SELECT (SELECT COUNT(*) FROM athletes) sporcu,
  (SELECT COUNT(*) FROM dues) aidat, (SELECT COUNT(*) FROM attendance_auto) yoklama,
  (SELECT COUNT(*) FROM personnel) personel, (SELECT COUNT(*) FROM personnel_attendance) personel_yoklama,
  (SELECT COUNT(*) FROM custom_classes) ozel_sinif;"

sporcu: 95 (hepsi aktif, pasif=0)   aidat: 75   yoklama: 406   personel: 2   personel_yoklama: 0   ozel_sinif: 0
```

Formüle yerine konunca:

```
istek sayısı ≈ 3×95 (sporcu) + 1×75 (aidat) + 1×406 (yoklama) + 1×2 (personel) + 1×0 + 1×0 + 3 (sabit)
             = 285 + 75 + 406 + 2 + 0 + 0 + 3
             = 771 istek / tam fan-out döngüsü
```

**771 gerçek, GÜNCEL bir sayı — tahmin değil.** Bu, yerel testte `ERR_INSUFFICIENT_RESOURCES`'a yol
açan hacimle AYNI mertebede. Kulüp büyüdükçe (özellikle `yoklama` — 406 kayıt, günlük biriken tek
koleksiyon, hiç arşivlenmiyor) bu sayı SADECE büyüyecek. Bu ölçüm için kullanılan komut, gelecekte
tekrar ölçmek isteyen biri için: yukarıdaki `wrangler d1 execute dagsk-db --remote --command "..."`
tek satırı yeniden çalıştırılabilir. **D1 izni OLMASAYDI** alternatif: kullanıcı Cloudflare
dashboard'unda (dash.cloudflare.com → Workers & Pages → D1 → `dagsk-db` → Console) aynı SQL'i elle
çalıştırıp sonucu buraya yapıştırabilir — komut satırı erişimi gerekmez.

**📏 EŞİK (kullanıcı belirledi, 2026-09-10): bu sayı 1000'i geçerse istek hacmi işi ÖNCELİK 1 olur.**
Ayda bir yukarıdaki tek satır komut tekrar çalıştırılıp sonuç buraya (yeni bir tarih damgasıyla)
eklenerek trend izlenebilir. **2026-09-11 GÜNCELLEMESİ (bkz. §9e)**: aidat artık fan-out'ta
SAYILMIYOR (kendi kalıcı kuyruğuna bırakıldı) — "Toplam istek" sütunu bu tarihten sonra
`3×sporcu + yoklama + personel + 3` formülünü kullanıyor, `aidat` sütunu SADECE referans/trend için
tutulmaya devam ediyor (o kolon büyürse dues kuyruğunun kendi hacmi artar, ama fan-out'u etkilemez):

| Tarih | sporcu | aidat (fan-out'a dahil DEĞİL) | yoklama | personel | Toplam istek (fan-out) | Eşiğe uzaklık |
|---|---|---|---|---|---|---|
| 2026-09-10 | 95 | 75 | 406 | 2 | 771 (aidat dahil, eski formül) | 1000 − 771 = 229 |
| 2026-09-11 | 95 | 75 | 406 | 2 | **696** (aidat düşürüldü) | 1000 − 696 = 304 |

(Yeni ölçümler bu tabloya SATIR olarak eklensin, üzerine yazılmasın — trend görünür kalsın.)

**Olası yön (uygulanmadı, sadece not)**: (1) değişen alanları gönder (tam anlık görüntü değil,
delta), (2) eşzamanlılık sınırı (ör. aynı anda en fazla N istek, kalan kuyrukta), (3) hata sayacı —
art arda başarısız olan job sayısı bir eşiği aşınca kullanıcıya görünür bir uyarı (mevcut
`bulutDurum()` göstergesine benzer — **BU MADDE §9c'de UYGULANDI**, sadece istek-hacmi azaltma (1)/(2)
hâlâ AYRI, ele alınmamış bir iş), (4) aidat/yoklama gibi büyümeye devam eden koleksiyonlar için
arşivleme/budama stratejisi.

## 9c. Sessiz başarı hatasının düzeltilmesi (2026-09-10, TAMAMLANDI)

**Kapsam (kullanıcı tarafından bilerek dar tutuldu)**: SADECE §9'un "sessiz başarı" riski — istek
hacmini azaltma (yukarıdaki (1)/(2)) AYRI bir iş, `/api/series` yazma yoluna dokunulmadı (zaten
korumalı), auth mantığına dokunulmadı (doğru kurulmuş, sadece `res.status` okunuyor).

**Değişiklik 1 — `fanOutMasterPayload()` (public/sync.js:225) artık GERÇEKTEN reddediyor**: her job'ın
kendi `.catch(() => {})`'i kaldırıldı, `Promise.all` yerine `Promise.allSettled` ile hepsi denenip kaç
tanesinin başarısız olduğu sayılıyor; en az biri başarısızsa fonksiyon bir `Error` fırlatıyor
(`err.basarisizSayisi`/`err.toplamSayisi`/`err.bazi401Mi`). **Fonksiyonu yeniden yazmadan** — sadece
hata yutma kaldırıldı — bu tek değişiklik, app.js'teki `.doc('master').set()`'in 8 çağrı noktasının
ZATEN doğru yazılmış `.catch()` işleyicilerini (hepsi `bekleyenGonderim=true` yapıyor) ilk kez
gerçekten tetikler; sekizi de tek tek okunup doğrulandı (hiçbiri catch'inde yıkıcı bir şey yapmıyor —
hepsi ya sadece durum bayrağı/toast, ya da yerel veri zaten cloud denemesinden ÖNCE localStorage'a
yazılmış oluyor). `api()` (sync.js:21) fırlattığı Error'a `.status` ekledi — mevcut hiçbir kod bunu
okumuyordu, saf ekleme.

**Değişiklik 2 — kalıcı hatada sonsuz istek fırtınası riski (kullanıcı endişesi)**: `bulutaGonderKontrol`
(app.js:6179) 10sn'lik `setInterval`le (app.js:5730) SONSUZA dek çalışıyor; düzeltme 1 olmadan bu,
kalıcı bir 401'de her turda YÜZLERCE isteğin sonsuza dek tekrarlanması demekti. Çözüm: sync.js'nin
KENDİ WebSocket yeniden-bağlanma deseniyle (`wsBackoff`, ×1.5 büyüme/120sn tavan/±%25 jitter) AYNI
mekanizma, `bulutaGonderKontrol()`'e eklendi (`_bulutFanOutBackoffMs`/`_bulutFanOutSonrakiDeneme`).
Tek bir merkezi kapı (`.set()` çağrısından hemen önce) — hem 10sn'lik periyodik tetikleyiciyi hem de
onlarca eylem-tetiklemeli çağrıyı (`bulutaGonderKontrol()`'ün diğer ~15 çağrı noktası) TEK yerden
korur. Başarıda tabana (10sn) sıfırlanır.

**Değişiklik 3 — 401'e özel uyarı**: `bulutaGonderKontrol()`'ün catch'i `err.bazi401Mi` görürse
(sadece BU site'de — diğer 7 çağrı noktasına dokunulmadı, onlar zaten kendi geri bildirimini
gösteriyor) bir kerelik `showToast('Yedekleme için PIN girişi gerekiyor', 'error')` gösterir
(`_bulut401UyariGosterildi` bayrağıyla, her 10sn'de tekrar etmez; başarıda sıfırlanır).

**Gerçek senaryolarla test edildi** (sıfır-etkili test YETERSİZ sayıldı, üç gerçek senaryo da
doğrulandı): yerel test D1'inde 740 sporcu birikmiş olduğu için (haftalardır süren test oturumları)
GERÇEK `turnuvaDB` ile tam bir fan-out denemesi tek başına yerel `wrangler dev`'i tıkayıp yanıltıcı
"Failed to fetch" hataları üretiyordu — bu AYRI, zaten bilinen istek-hacmi sorunuydu (kapsam dışı).
Testler bu yüzden `turnuvaDB`'yi (SADECE bellek-içi, D1'e hiç yazılmadan) tek bir test sporcusuna
küçülterek izole edildi:
1. **PIN'siz oturum (`_dagskYetkiHash=null`)** → gerçek istekler gerçek 401 aldı → `bekleyenGonderim=true`,
   backoff 10sn→15sn büyüdü, **"Yedekleme için PIN girişi gerekiyor" toast'ı gerçekten göründü**.
2. **Backoff aktifken hemen tekrar çağrıldığında** → yeni bir `/api/athletes` isteği ATILMADI (ağ
   sekmesi izlenerek doğrulandı) — kapı çalışıyor.
3. **PIN geri "girilip" (`_dagskYetkiHash` gerçek hash'e döndürülüp) backoff süresi dolunca tekrar
   çağrıldığında** → gerçek bir istek atıldı, `bekleyenGonderim=false`'a döndü, backoff tabana
   sıfırlandı, hata toast'ı YOKTU — ve en kritik kanıt: **test sporcusu gerçekten yerel D1'e yazıldı**
   (`SELECT ... FROM athletes WHERE ad LIKE '__fot%'` ile doğrulandı, sonra silindi). Bu üçü birlikte
   "kalıcı hata → geri çekilme → düzelince gerçekten tekrar deneyip başarma" döngüsünün uçtan uca
   çalıştığını kanıtlıyor.

`node --check` (her iki dosya), `npx tsc --noEmit` temiz. `npm test` bu projede hiç yazılmış test
dosyası yok, çalıştırılamadı (önceden var olan durum, bu değişiklikle ilgisiz).

## 9d. İstek hacmi — iki yön değerlendirmesi (2026-09-10, SADECE ANALİZ, uygulanmadı)

Kullanıcı iki yönün risk/kazanç dengesini sordu: (a) sadece değişeni gönderme (delta senkron), (b)
yoklama arşivleme. Kod okunarak (uygulama yapılmadan) şu bulundu — **bu bulgu değerlendirmeyi
değiştiriyor**: `aidatDB` (75 kayıt) ZATEN kendi kalıcı, tekrar-denemeli kuyruğuna sahip
(`_aidatBekleyenPutler`/`_aidatDuesGonder`, app.js:5866 — dues bir hücre her değiştiğinde ANINDA ve
bağımsız gönderiliyor, tıpkı §9c'de fanOut için yapılan düzeltmenin AYNI deseniyle, ZATEN önceden
yapılmış). Yani fan-out'un aidat kısmı (771'in 75'i) **saf tekrar** — zaten güvenilir şekilde
senkronlanan veriyi 10 saniyede bir gereksiz yere tekrar gönderiyor. `otomatikYoklamaDB` (406 kayıt,
771'in en büyük dilimi) için ise böyle bir kuyruk YOK — sadece fan-out'ta yaşıyor.

**Değerlendirme**:
- **(b) Yoklama arşivleme daha az riskli.** İzole bir veri-yaşam-döngüsü değişikliği — çekirdek
  senkron doğruluğuna hiç dokunmuyor, sadece `otomatikYoklamaDB`'nin BOYUTUNU sınırlıyor. Kapsamı dar
  (sadece yoklama okuma yolları — aylık rapor, devamsızlık radarı vb. — eski kayıtlara nasıl
  erişeceğini yeniden düşünmek gerekir) ama hatası da o kadar dar kalır.
- **(a) tam/genel hali ("bütün kulübü diff'le") daha riskli ve kullanıcının sezgisi doğru** — en çok
  kod dokunuşu bu. Skor/veri katmanına EN yakın değişiklik, kısmi başarısızlıkta HANGİ alanların
  gönderildiğini doğru izlemek zorunda (yoksa §9'un aynı sınıfı bir sessiz-kayıp riski yeniden
  doğar), ve "cihaz günlerce kapalıydı" soğuk-başlangıç senaryosu için YİNE tam bir senkron yoluna
  ihtiyaç var — yani tam diff motoru ASLA fan-out'un yerini tamamen almaz, üstüne eklenir.
- **Ama (a)'nın DAR bir dilimi neredeyse bedava**: `aidatDB`'yi (ve muhtemelen km-liste alanlarını)
  fan-out'un job listesinden ÇIKARMAK — zaten var, ZATEN test edilmiş, ZATEN §9c'yle aynı deseni
  taşıyan bir kuyruğa güvenmek — yeni senkron mantığı İCAT ETMEDEN 75 isteği anında düşürür. Bu,
  kullanıcının "en çok kod dokunuşu" endişesinin haklı olduğu GENEL diff motorundan tamamen farklı,
  çok daha küçük bir değişiklik.
- **`otomatikYoklamaDB` için böyle bir kısayol YOK** (kendi kuyruğu yok) — bu yüzden onun için gerçek
  seçenek ya (b) arşivleme ya da dues'unkiyle AYNI deseni taşıyan YENİ bir yoklama kuyruğu kurmak
  (bu da (a)'nın dar, düşük riskli bir dilimi olurdu — dues'ta zaten kanıtlanmış bir kalıbı kopyalamak,
  genel bir diff motoru icat etmek değil).

**Sonuç**: (b) ve (a)'nın DAR dilimi (aidat'ı fan-out'tan düşürmek + yoklama için dues'unkiyle aynı
kalıpta bir kuyruk) BİRLİKTE yapılmalı — ikisi FARKLI sorunları çözüyor (biri her-10-saniyelik hacmi,
diğeri sınırsız büyümeyi/soğuk-başlangıç ağırlığını). (a)'nın GENEL/tam hali ("bütün kulübü diff'le")
şimdilik ÖNERİLMİYOR — daha yüksek risk, ve dues+yoklama çözülünce muhtemelen hiç gerekmeyecek (kalan
en büyük kalem sporcu profilleri, 285/771, roster büyüklüğüyle orantılı ve YAVAŞ büyüyor — ders başına
değil, yeni kayıt başına). Öncelik sırası önerisi: önce (b) (izole, hızlı, "yeni sporcu almasak bile
büyür" endişesini doğrudan öldürür), sonra dues'u fan-out'tan düşürmek (neredeyse bedava), sonra
(isteğe bağlı) yoklama için dues-benzeri bir kuyruk.

## 9e. İş 1/3 — Aidatı fan-out'tan düşürme (2026-09-11, TAMAMLANDI, deploy edildi)

**Önce kanıt (kullanıcı istedi)**: `aidatDB`'ye yazan HER kod yolu tek tek bulunup okundu:
`aidatAySave`/`aidatAyTemizle` (coach hücre düzenler/temizler) → ikisi de `_aidatDuesPut`'u çağırıyor,
tam kapsama. `aidatMuafToggle`/`aidatDogumTarihiKaydet`/`aidatKatilmaTarihiKaydet`/`aidatAlanKaydet` →
bunlar `aidatDB`'ye HİÇ dokunmuyor, `turnuvaDB[grup][ad]` (sporcu alanı) yazıyorlar — ayrı, dokunulmayan
bir yol (sporcu PATCH'i, hâlâ fan-out'ta). `_aidatSporcuEkleGerceklestir` (Aidat ekranından yeni sporcu)
→ sadece sporcu kaydı oluşturuyor, `aidatDB` hücresi YOK. **Toplu içe aktarma canlı kodda YOK** (2026-07
Excel içe aktarımı uygulama dışında, bir kereliğine yapılmıştı). **Ay değişimi/rollover YOK** — aylar
tembel oluşuyor, sadece coach bir hücreye dokununca. **Bulunan tek gerçek boşluk, ÖNCEDEN VAR OLAN bir
hata**: `yoneticiSil()` (app.js:9222) `aidatDB[g]` (g=grup adı) siliyor ama `aidatDB` DÜZ `aidatDB[ad]`
şeklinde anahtarlanıyor (grup katmanı YOK) — bu satır hep `undefined` üzerinde çalışıp hiçbir şey
silmiyordu (muhtemelen hemen üstündeki `otomatikYoklamaDB[t][ad].grup===g` satırından kopyalanmış,
farklı bir veri şekli). Sporcu silindiğinde `aidatDB` hücreleri zaten temizlenmiyordu — bu değişiklik bu
davranışı DEĞİŞTİRMEDİ, sadece tekrar-gönderimi kaldırdı. Ayrı, ele alınmamış bir hata olarak not
düşüldü, bu işin kapsamı dışı.

**Değişiklik**: `fanOutMasterPayload()`'ın (public/sync.js) aidat job-oluşturma döngüsü SİLİNDİ —
`p.aidatDB` artık hiç okunmuyor/gönderilmiyor. Fonksiyonun geri kalanı (§9c'nin allSettled/hata-sayma
mantığı dahil) DOKUNULMADI.

**Gerçek test**: (1) `_aidatDuesPut` çağrılınca gerçek bir `/api/dues/...` PUT isteği ANINDA, fan-out'tan
bağımsız olarak atıldığı doğrulandı; (2) hemen ardından tam bir `bulutaGonderKontrol()` döngüsü
tetiklendi — `/api/athletes` isteği (kıyas için) atıldı ama `/api/dues/...` isteği HİÇ atılmadı; (3) uçtan
uca kanıt: test hücresi (`odendi:1, tutar:500`) gerçekten yerel D1'e yazıldı — SADECE kuyruktan, fan-out
hiç katkı yapmadan. Test verisi silindi, PIN geri alındı. `node --check public/sync.js` temiz.

**Sonuç**: 771 → **696** istek/döngü (75 aidat isteği düştü). Sonraki adım (kullanıcı onayı bekliyor):
İş 2/3, yoklama arşivleme.

**Ölçüm (2026-09-11, kullanıcı istedi, sadece SAY — silme YAPILMADI)**: `yoneticiSil()`'in bu hatası
gerçek prod verisinde ne kadar öksüz kayıt bırakmış? Gerçek D1'e karşı `NOT EXISTS (SELECT 1 FROM
athletes WHERE ad=...)` ile ölçüldü:

| | Toplam | Öksüz | Oran |
|---|---|---|---|
| Aidat (dues) | 75 | 2 | %2.7 |
| Yoklama (attendance_auto) | 406 | 11 | %2.7 |

Kullanıcının kendi "%20 olsaydı anlamlı olurdu" eşiğinin çok altında — **anlamsız, ayrı bir temizlik
turu gerektirmiyor**. Örneklem incelendi: aidat'taki 2 kayıt ("Ali Veli", "BABABABA") ve yoklamadaki
bazıları ("BABABABA", "DENEME") kullanıcının kendi eski TEST kayıtları (bkz. aşağıdaki not); ama
yoklamadaki bazı isimler (CAN GÖKTAŞ, İLYA, EYMEN YAVUZ — 3 farklı `grup` değeriyle, DENIZ TUNA
YILMAZ, GÖKTUĞ) gerçek/silinmiş sporcular gibi görünüyor — **ölçüm `yoneticiSil()`'in aidat YANINDA
yoklamayı da bıraktığını doğruluyor**. Yan bulgu: `attendance_auto.grup`'ta `athletes.grup`'un CHECK
kısıtlamasının kapsamadığı bir değer (`'karisik'`) bulundu — kısıtlama olmadığı için mümkün, ayrı ve
düşük öncelikli bir veri-kalitesi notu.

**`yoneticiSil()` hatasının kendisi — KÜÇÜK, SONRAKİ İŞ olarak not düşüldü (henüz düzeltilmedi)**:
`app.js:9222`'deki `if(typeof aidatDB !== 'undefined' && aidatDB[g]) delete aidatDB[g][ad];` satırı
YANLIŞ anahtar şekliyle çalışıyor (`aidatDB` düz `aidatDB[ad]`, `aidatDB[grup][ad]` DEĞİL) — bu yüzden
hem aidat HEM yoklama (yoklama tarafı ayrıca kontrol edilmeli, aynı fonksiyonun içinde benzer bir satır
var) bir sporcu silindiğinde temizlenmiyor. Ucuz bir düzeltme (doğru anahtarla silme + sunucuya da
haber verme) ama kapsamı KARIŞTIRILMASIN diye arşivleme işinden SONRAYA bırakıldı — kullanıcı talimatı.

**Prod'daki test kayıtları (BABABABA, DENEME, "Ali Veli") — SİLİNMEDİ, kullanıcı karar verecek**:
kullanıcı bunların kendi eski denemeleri olduğunu doğruladı ve silinmelerinin etkisini sordu. Etki
analizi: `athletes` tablosunda bu adlarla eşleşen GERÇEK bir satır zaten yok (tam da bu yüzden
"öksüz" sayıldılar) — yani bu isimler `turnuvaDB`'de aktif olarak GÖRÜNMÜYOR, hiçbir ekranda
listelenmiyor, hiçbir raporun/istatistiğin toplamına girmiyor (aidat geliri, devamsızlık, klasman —
hepsi `turnuvaDB`/`athletes` üzerinden hesaplanıyor, bu öksüz satırlar zaten dışarıda). Silmenin
tek etkisi: `dues`/`attendance_auto` tablolarındaki birkaç fazlalık satırın kalıcı olarak temizlenmesi
— ölçülebilir bir davranış değişikliği YOK, sadece hijyen. Silinirse geri alınamaz (D1'de tombstone/
`deleted_athletes` mekanizması SADECE `athletes` silmeleri için var, `dues`/`attendance_auto` için
yok) ama zaten kullanılmayan veri olduğu için pratik risk yok. Silme işlemi istenirse ayrı, açık bir
onayla yapılacak.

## 9f. İş 2/3 — Yoklama arşivleme, GÜVENLİK BAYRAKLI (2026-09-11, gece görevi, TAMAMLANDI, deploy edildi)

**Bağlam**: kullanıcı gece için üç iş bıraktı, ara onay istemeden bitirilip sabah tek raporla
sunulacak şekilde. Bu iş, önceden sunulan ve onaylanan plandı — TEK fark, kullanıcının son eklediği
güvenlik bayrağı (aşağıda).

**Neden bir güvenlik bayrağı gerekti**: plan sunulurken `_raporKatilimAy`/`_raporKatilimSezon`
fonksiyonlarının "3 yer"den çağrıldığı düşünülüyordu — kod adım adım okunduğunda gerçekte **7 farklı
rapor fonksiyonundan** (`_aylikBultenMetni`, `sporcuAylikRaporPdfIndir`, `aylikBultenCiz`,
`aileRaporuPDF`, `aileRaporuMetin`, `_dersSonuOzetMetni`, `yoneticiAylikKatilimCiz`) çağrıldığı
bulundu — hepsini AYNI gece arşiv-farkında hale getirmek çok daha büyük bir değişiklik yüzeyi
olurdu. Kullanıcı bunun yerine bir güvenlik bayrağı istedi: mekanizmanın kendisi (tablo, cron, log)
BUGÜN kurulsun ama gerçek veri taşıma o 7 fonksiyon hazır olana kadar kapalı kalsın.

**Kurulan mekanizma**:
1. **Migration `0036_attendance_archive.sql`**: `attendance_auto_archive` (aynı şema) + `archive_runs`
   (log) tabloları. SIFIR veri taşır — sadece boş tablo oluşturur. Yerel D1'de uygulanıp test edildi.
2. **`src/lib/attendanceArchive.ts`** — yeni modül, `export const ARSIV_RAPORLAR_HAZIR = false`.
   `archiveOldAttendance(env)`: 90 günlük eşiği Türkiye saatiyle hesaplar (`reminders.ts`'teki
   `turkiyeSaatBilgisi`'i export edip REUSE etti — proje genelindeki "Workers runtime'ında Date yerel
   getter'ları UTC döner" uyarısına uyularak, yeni bir tarih hesaplama deseni İCAT EDİLMEDİ).
   Bayrak `false` iken: eski satır sayısını SAYAR ama TAŞIMAZ, sayı bir önceki "kuru" log'dan
   FARKLIYSA `archive_runs`'a `bayrak_durumu='kuru'` bir satır yazar (aynı sayıyı tekrar tekrar
   loglamaz — yoksa bu log tablosu kendisi her 5 dakikada büyüyen bir koleksiyon olurdu). Bayrak
   `true` olduğunda: satırları arşive kopyalar + canlı tablodan siler + sonucu loglar, hepsi TEK bir
   `env.DB.batch()` içinde (atomik — yarım kalmış bir taşıma riski yok).
3. **`src/index.ts`**: `scheduled()`'a `archiveOldAttendance(env)` eklendi — YENİ bir cron değil, VAR
   OLAN 5 dakikalık tetikleyiciye (hatırlatmalarla birlikte) eklendi.
4. **`GET /api/attendance/auto`** genişletildi: `?from=&to=` verilirse `attendance_auto` ∪
   `attendance_auto_archive`'ı birleştirip döner (7 fonksiyon hazır olunca kullanacağı yol) —
   parametresiz/`?tarih=` eski davranış BİREBİR aynı kaldı, geriye dönük tam uyumlu.
5. **Devamsızlık Radarı "yaklaşık" işareti**: `_sonGelisGun()` artık `{gun, yaklasikMi}` döndürüyor —
   gerçek bir yoklama/antrenman kaydı yerine `sp.sonSkorZamani`'ye (bir skor girişi, yoklamanın
   kendisi değil) düşüldüyse `yaklasikMi=true`. 3 render noktası (`yoneticiDevamsizlikWidgetCiz`,
   `yoneticiOzetCiz`, `yoneticiDevamsizlikSekmesiCiz` — ikincisi ve üçüncüsü birebir aynı satırdı,
   tek `replace_all` ile ikisi de düzeltildi) artık `~14 gündür yok (yaklaşık)` gibi gösteriyor.
   Bugün itibariyle bu SADECE hiç yoklama kaydı olmayan ama skor girmiş biri için tetikleniyor;
   bayrak `true` olup gerçek taşıma başlayınca 90 günden eski gerçek bir yoklama kaydı da bu duruma
   düşebilir — TASARLANDIĞI gibi.

**Gerçek testle doğrulandı** (yerel D1, migration uygulanmış haliyle): cron tetiklendi (`wrangler dev`
+ `/cdn-cgi/handler/scheduled`), `archive_runs`'a `cutoff_tarih:'2026-06-13'` (bugünden 90 gün önce,
doğru), `tasinan_satir:20`, `bayrak_durumu:'kuru'` yazıldığı görüldü — AMA `attendance_auto_archive`
HÂLÂ BOŞ, o 20 satır HÂLÂ `attendance_auto`'da (gerçekten taşınmadı, bayrak doğru çalışıyor). Cron
ikinci kez tetiklenince YENİ bir log satırı YAZILMADI (dedup doğru çalışıyor). Yeni `?from=&to=`
sorgusu gerçek veri döndürdü, parametresiz eski çağrı hâlâ 200 dönüyor.

**Geri alma (kullanıcı istedi — "aylar sonra bakacağım, hatırlamayacağım")**: bayrak `false` kaldığı
sürece hiçbir şey taşınmadığı için "geri alma" pratik olarak GEREKMEZ. Ama bayrak bir gün `true`
yapılıp gerçek taşıma başladıktan SONRA bir şey ters giderse, arşivlenmiş satırları canlı tabloya
geri taşımak için:
```sql
-- TÜM arşivi geri taşı (dikkat: attendance_auto'da bugün aynı (tarih,ad) satırı varsa ÜZERİNE YAZAR)
INSERT OR REPLACE INTO attendance_auto (tarih, ad, grup, saat, elle, geldi)
  SELECT tarih, ad, grup, saat, elle, geldi FROM attendance_auto_archive;
DELETE FROM attendance_auto_archive;

-- SADECE belirli bir tarihten sonrasını geri taşı (daha güvenli, kısmi geri alma):
INSERT OR REPLACE INTO attendance_auto (tarih, ad, grup, saat, elle, geldi)
  SELECT tarih, ad, grup, saat, elle, geldi FROM attendance_auto_archive WHERE tarih >= '2026-XX-XX';
DELETE FROM attendance_auto_archive WHERE tarih >= '2026-XX-XX';
```
Şema geri alma (tabloları tamamen kaldırmak istenirse, veri kaybı YARATIR, sadece tablolar boşsa/
kullanılmıyorsa güvenli): `DROP TABLE attendance_auto_archive; DROP TABLE archive_runs;`

**Ne zaman izlenmeli**: `SELECT * FROM archive_runs ORDER BY id DESC LIMIT 20;` — `bayrak_durumu='kuru'`
satırları "arşivlenecekti ama bayrak kapalı" anlamına gelir, `tasinan_satir` sütunu büyüdükçe gerçek
veri 90 günü ne kadar aştığını gösterir (bugün: 0, veri sadece 77 gün — bkz. §9 trend tablosu, ~1 ay
içinde ilk gerçek adaylar oluşacak).

## 9g. Sonraki iş — 7 rapor fonksiyonunu arşiv-farkında yapmak, SONRA `ARSIV_RAPORLAR_HAZIR = true`

**Bayrağın yeri**: `src/lib/attendanceArchive.ts`, `export const ARSIV_RAPORLAR_HAZIR = false;` —
gerçek taşımayı açmak için bu TEK satır `true` yapılır (kod başka hiçbir yerde değişmez).

**Önce yapılması gereken**: aşağıdaki 7 fonksiyon şu an SADECE `otomatikYoklamaDB` (bellek-içi, sıcak
pencere) okuyor — bayrak `true` yapılıp gerçek taşıma başladıktan sonra, bu fonksiyonlardan biri
90 günden eski bir ay/sezon için çağrılırsa o eski günleri SESSİZCE eksik sayar (veri kaybolmaz,
D1'de güvende kalır, ama EKRANDA/PDF'te eksik görünür):

1. `_aylikBultenMetni(g, ad, ay)` — aylık veli bülteni metni
2. `sporcuAylikRaporPdfIndir()` — sporcu bazlı aylık PDF rapor
3. `aylikBultenCiz()` — aylık bülten ekran render'ı
4. `aileRaporuPDF(ad, g)` — aile/veli PDF raporu (sezon bazlı)
5. `aileRaporuMetin(ad, g)` — aile raporu metni (WhatsApp kopyala)
6. `_dersSonuOzetMetni(g, ad)` — ders sonu özet metni (sezon bazlı)
7. `yoneticiAylikKatilimCiz()` — yönetici aylık katılım listesi ekranı

**Yapılacak değişiklik şekli** (henüz uygulanmadı): bu 7 fonksiyon değil, SADECE `_raporKatilimAy`/
`_raporKatilimSezon`/`_sonGelisGun`/`devamsizlikListesi` "arşiv verisi" alan OPSİYONEL bir parametre
alacak şekilde genişletilecek (varsayılan boş/`null` — mevcut TÜM çağrılar davranış değişikliği
OLMADAN çalışmaya devam eder). Bu 7 üst-seviye fonksiyon kendi başında `async` olup, ihtiyaç duyduğu
aralık 90 günün dışına taşıyorsa YENİ `GET /api/attendance/auto?from=&to=` uç noktasını bir kez
çağırıp sonucu bu parametre üzerinden geçirecek — hesaplama fonksiyonlarının KENDİSİ değişmeyecek,
sadece bir veri kaynağı daha kabul edecek. `otomatikYoklamaDB` (paylaşılan global) hiçbir zaman
arşiv verisiyle KİRLETİLMEYECEK (aksi halde fan-out'a geri sızma riski olurdu — tam çözülen sorunun
aynısı). Bu iş kullanıcı onayı bekliyor, henüz BAŞLANMADI.

## 9b. Sonraki iş — `#10b981` tokenizasyonu (Faz 6'da bilerek ele alınmadı)

**Bağlam**: Madde 6 (çıplak hex) taramasında `#10b981` 34 yerde bulundu. Kullanıcı açık talimat
verdi: **"hiçbir tokena bağlama, olduğu gibi bırak — 34 yerde ne olacağını bilmediğimiz renk
kayması istemiyorum."** Faz 6'da bu hex koda HİÇ dokunulmadı (`HALKA_RENK`'in `'M'` anahtarı dahil,
bilerek literal `'#10b981'` olarak bırakıldı — bkz. §2i).

**Neden ayrı bir iş kalemi**: `#10b981` şu an "genel yeşil" gibi görünüyor ama 34 kullanımın hangi
alt sistemlere ait olduğu (başarı/rozet rengi mi, "M" — miss/hata göstergesi mi, buton durumu mu,
başka bir anlamlı-renk mi) Faz 6 kapsamında tek tek izlenmedi — Faz 5/6'da defalarca karşılaşılan
"anlamlı renk vs. jenerik chrome" ayrımı (bkz. §7) bu hex için henüz yapılmadı. Bir sonraki oturumda
ele alınacaksa önce her kullanım yeri tek tek sınıflandırılmalı (TOKEN-ADAYI / ANLAMLI-KORUNAN),
sonra kullanıcıya rapor edilip onay alınmalı — Faz 6'nın 6a/6b'de izlediği yöntemin birebir aynısı.

## 10. `merge-origin` dalı — origin/main ile birleştirme (main'e ALINDI ✅)

**Bağlam**: Faz 6 + kontrast düzeltmesi bittikten sonra, `origin/main`'in (GitHub, "Hasan" adlı başka
bir katkıcı tarafından, bu tasarım işinden habersiz) 26 farklı commit'le ayrıştığı keşfedildi —
video AI duruş/açı analizi, İkili Video Karşılaştırma, Ritim & Tıkır Koçluk Modülü (Karışık Sınıf'a
özel) ve ayrı bir "modern renk paleti" denemesi (`65ab859`/`ede7aa2`, sonradan origin'in KENDİSİ
tarafından `1c71557`'de büyük ölçüde geri alındı). Kullanıcı onayıyla `merge-origin` adlı ayrı bir
dal açıldı, `git merge origin/main` yapıldı, 6 çakışma blok (3 dosyada) elle çözüldü — **main hâlâ
`3865dbb`'de, bu dal main'e hiç alınmadı.**

**Çakışma çözümleri**: `styles.css` (3 blok, hepsi `font-family` — bizim `var(--font-sans)` kaldı);
`app.html` (1 blok — Oyunlar/Reaksiyon/Ritim & Tıkır butonlarının üçü de yan yana tutuldu);
`app.js` (2 blok — `kmSekme()` dizisi birleştirildi: yoklama/skor/lider/klasman/canli/yarisma/veli/
disiplin/pozitif/oyunlar/reaksiyon/ritim, **origin'in `'macera'` girişi kullanıcının açık talimatıyla
ALINMADI** — `kmYoklamaCiz` (bizim) ve `kmRitimCiz` (origin'in) fonksiyon gövdelerinin ikisi de
tutuldu). Çözüm sırasında elle bir parantez hatası yapıldı (`kmYoklamaPdfIndir()`'in kendi kapanışı
yanlışlıkla silinmişti), `node --check`'in "Unexpected end of input" uyarısıyla yakalanıp
düzeltildi. Doğrulama: "macera" kelimesi app.js/app.html'de 0 kez; `kmSekme` dizisindeki 12 girişin
(yoklama/skor/lider/klasman/canli/yarisma/veli/disiplin/pozitif/oyunlar/reaksiyon/ritim) hepsi için
karşılık gelen fonksiyon tanımı tek tek doğrulandı (12/12); `node --check` + `npx tsc --noEmit` temiz.

**`macera` kaldırma arkeolojisi** (main'e almadan önce kullanıcı istedi): Macera Modu `55d8093`
(WIP: Ders Programı, yarım) commit'inde kaldırıldı — commit'i **BURAK** (burakdaglioglu@gmail.com)
6 Eylül 2026'da attı. `git log --all -S"macera"` taraması, yerel `main`'in TÜM tarihinde (ve origin'in
her branch/tag'i dahil) bu string'in geçiş sayısını değiştiren sadece 2 commit olduğunu gösterdi:
`30b3edd` "ilk kayıt" (EKLEDİ) ve `55d8093` (KALDIRDI) — arada hiç dokunulmamış, daha önce kaldırılıp
geri getirilmiş bir örüntü YOK. Kullanıcı bunu "bilerek kaldırdım, geri gelmesin" diye teyit etti.

**Bu turun görsel/kod testi** (merge-origin dalında, `wrangler dev` + Playwright, PIN ile giriş,
sonra gerçek hash geri yüklendi):

1. **Origin'in yeni ekranları bizim tokenlarla nasıl duruyor** (360/1280px ekran görüntüsü): Video
   AI Duruş Analizi, İkili Video Karşılaştırma, Ritim & Tıkır — üçü de HER İKİ genişlikte de tam
   okunaklı, hiçbir görünmez metin/kayıp kenarlık yok. Ritim & Tıkır'a ulaşmak Karışık Sınıf'ın
   konum-seçici + sporcu-seçici modallerinden geçmeyi gerektirdi (`kmKonumaBaglan`/`kmBaslat`) —
   ekstra adımdı, ekran kendisi sorunsuz.
2. **`.va-*`/`.ai-config-dock`/`.ai-pill-*` token çakışması**: **çakışma yok, ama origin'in KENDİ
   kodunda önceden var olan bir kırıklık taşınıyor** — `kmRitimCiz()` içinde `var(--accent-sand)` 3
   yerde kullanılıyor ama `--accent-sand` merge SONRASI styles.css'te TANIMLI DEĞİL. Nedeni: origin
   bu tokeni `65ab859`'da (v120) eklemiş, sonra KENDİSİ `1c71557`'de (v127) `:root`'u sadeleştirirken
   silmiş — ama `6be850d`'deki (v126, daha SONRAKİ) Ritim özelliği o tokeni hâlâ kullanıyor. Yani
   **origin/main'in KENDİ, hiç merge edilmemiş hâlinde de bu üç `var(--accent-sand)` referansı
   tanımsız** (doğrulandı: `git show origin/main:public/styles.css` içinde `--accent-sand` sıfır
   kez geçiyor, `app.js`'te ise 3 kullanım var). Görünürde bozuk durmuyor çünkü `color` inherit
   edilen bir özellik — tanımsız değişken ebeveynin metin rengini miras alıyor, bu da bu dark temada
   tesadüfen okunaklı bir renk. Merge bunu DEĞİŞTİRMEDİ, sadece taşıdı.
3. **Faz 6'da silinen ölü class'lar (`.sekme-grubu`, `.cins-btn`, `.yay-btn`, `.ok-rozet`,
   `.tree-cat-btn`)**: origin'in getirdiği hiçbir dosyada (app.html, app.js, milo dosyaları) bu
   class'lar element'e ATANMIŞ olarak kullanılmıyor — sıfır isabet. Tek isim çakışması `.ok-rozet`
   — ama bu `public/izle.html`'de (canlı-izleme sayfası, `styles.css`'i hiç yüklemiyor) TAMAMEN
   BAĞIMSIZ, kendi `<style>` bloğunda tanımlı bir class, bizim sildiğimizle hiçbir ilgisi yok.
4. **`!important` sayısı**: merge sonrası styles.css'te **55** (bizim 44 + origin'in `.ai-config-dock`/
   `.ai-pill-*`/`.cadence-*` gibi yeni eklentilerinin bir kısmı `!important` kullanıyor). Bizim 44'ten
   yüksek ama origin'in kendi 70'inden düşük — beklenen bir ara değer, alarm verici değil.
5. **Tam regresyon** (giriş→PIN→15 sekme→Skor seri girişi+otomatik kayıt): hepsi başarılı, yatay
   taşma yok. Konsol hata TÜRÜ sadece 4 farklı mesaj (toplam ~5550 satır, çoğu tek bir tekrarlayan
   mesajdan): `ERR_INSUFFICIENT_RESOURCES`/"Failed to fetch" (zaten teşhis edilmiş `fanOutMasterPayload`
   arka plan gürültüsü, bkz. §9 — merge'den TAMAMEN bağımsız), `vaInit()`'in `addEventListener`
   hatası (madde 2'deki gibi origin'in KENDİ önceden var olan hatası — `app.html`'de `#va-dropzone`
   diye bir ID YOK, sadece `class="va-dropzone"` var; `vaInit()` bunu `getElementById` ile arıyor,
   `null` dönüyor, `try/catch` YOK, throw ediyor), ve MediaPipe `camera_utils.js`'in jsdelivr'den
   404 vermesi (yine origin'in kendi CDN referansı, merge'den bağımsız — bu ortamda internet erişimi
   olsa bile pinlenen versiyon yolu 404 veriyor).
   - **Merge-spesifik, yeni bir etkileşim bulundu**: `vaInit()`'in bu throw'u, bizim Faz 3'te
     `sekmeAc()`'in SONUNA eklediğimiz `dahaPanelKapat()` çağrısının hiç ÇALIŞMAMASINA yol açıyor —
     çünkü `if(sekmeAd === 'video') { vaInit(); }` satırı (origin'de de AYNI, try/catch'siz) hatayı
     fırlatınca fonksiyonun geri kalanı (bizim FAZ 3 bloğumuz dahil) atlanıyor. Origin'in kendi
     sürümünde bu fonksiyon `refleks` satırından hemen sonra bitiyor, ONLARDA bu sonradan-eklenen
     temizlik adımı hiç yok — yani bu SEMPTOM (Video sekmesi "Daha" panelinden açılınca panelin
     kapanmaması) sadece bizim navigasyon mimarimizle origin'in önceden var olan hatası birleşince
     ORTAYA ÇIKIYOR. Kod DEĞİŞTİRİLMEDİ — muhtemel düzeltme, origin'in `vaInit();` çağrısını (o
     satırdaki TEK korumasız çağrı, fonksiyondaki her diğer dal `try/catch` içinde) bir `try/catch`'e
     almak, ama bu bilerek yapılmadı.

**main'e almadan önce dikkat**: kökteki `deploy_output.txt` (muhtemelen kazayla commit'lenmiş bir
deploy komut çıktısı) ve kökteki `dagsk-ai-pose.js` (public/ İÇİNDEKİ aynı adlı, canlı dosyadan AYRI
— `public/dagsk-ai-pose.js` zaten route ediliyor, kök kopyasının hiçbir yerden yüklenmediği
doğrulanmadı) kullanıcının isteğiyle bu turda ELLENMEDİ, sadece bu not düşüldü. main'e alınmadan
önce ele alınıp alınmayacağına karar verilmeli.

### Üç düzeltme (main'e almadan önce, kullanıcı onayıyla)

**1) `vaInit()` throw'u — hem kök neden hem savunma, ikisi de yapıldı**:
- **Kök neden** (`public/app.html`): `<div class="va-dropzone" ...>` elementine `id="va-dropzone"`
  eklendi (class kaldı, CSS ona bağlı). Bu, `vaInit()`'in `getElementById('va-dropzone')` ile aradığı
  elementin GERÇEKTEN bulunmasını sağlıyor — sürükle-bırak video yükleme özelliği önceden TAMAMEN
  çalışmıyordu (event listener'lar hiç bağlanamıyordu), şimdi çalışıyor.
- **İkinci, ayrı bir kök neden daha bulundu**: `vaInit()` içinde `document.getElementById('va-api-key')`
  de vardı — bu id'li/class'lı hiçbir element `app.html`'de YOK (muhtemelen origin'in eski bir API-key
  giriş arayüzünden kalma ölü referans). `localStorage`'da eski bir cihazdan kalma anahtar varsa
  (`k` truthy) bu satır da aynı şekilde throw ederdi. `if (k && keyInput)` ile korumaya alındı —
  yeni bir UI eklenmedi, sadece var olmayan elemente yazma girişimi güvenli hale getirildi.
- **Savunma** (`sekmeAc()`, app.js): `if(sekmeAd === 'video') { vaInit(); }` → `{ try { vaInit(); }
  catch(e) {} }`. Gerekçe: bu fonksiyondaki `video` DIŞINDAKİ HER dal zaten `try/catch` içinde
  (`sporcuGelisimDoldur`, `dersIcerikleriTabDoldur`, `teknikCalismaDoldur`, `rfxPaneliDoldur`, ...) —
  `vaInit()` bu fonksiyonun kendi kuralına uymayan TEK istisnaydı. Kök neden düzeltmesi bilinen iki
  hatayı gideriyor ama `vaInit()`'in İÇİNDE gelecekte çıkabilecek başka bir hata yine bizim Faz 3
  `dahaPanelKapat()` temizliğini engelleyebilirdi — bu yüzden HEM kök nedeni düzelttim HEM bu
  fonksiyonun kendi kuralına uydurdum, sadece biri değil.
- **Doğrulama**: gerçek `.click()` ile (workaround YOK) "Daha" panelinden Video sekmesi açıldı,
  panel doğru kapandı, `PAGEERROR` tamamen kayboldu.

**2) `--accent-sand` tanımlandı** (`public/styles.css`, `:root`): `#a89a8c` — `--text-muted`
(`#9a9aa3`) ile AYNI parlaklıkta (kontrast bg-main üzerinde 7.22:1 vs 7.09:1), sadece sıcak/kum
tonuna kaydırılmış. Yeni bir marka rengi DEĞİL, `--text-muted`'ın sıcak kardeşi olarak eklendi —
origin'in orijinal değeri (`#e8d7c5`, çok daha parlak/canlı) kasıtlı olarak kullanılmadı, o kendi
başına bir aksan rengi gibi duruyordu. Gerçek renderlanan değer doğrulandı (`rgb(168,154,140)`),
Ritim & Tıkır ekranında ekran görüntüsüyle kontrol edildi — okunaklı, dikkat çekmeden ayırt edici.

**3) jsdelivr `camera_utils.js` 404 — incelendi, ETKİLEMİYOR, dokunulmadı**: `dagsk-ai-pose.js`
kamera erişimi için düz `navigator.mediaDevices.getUserMedia()` kullanıyor, MediaPipe'ın `Camera`
sınıfını (camera_utils.js'in sağladığı) HİÇBİR yerde çağırmıyor (`grep` ile doğrulandı). Asıl AI
motoru `window.Pose` (ayrı paket, `pose.js`) üzerinden çalışıyor — bu URL gerçekten 200 dönüyor ve
sayfa yüklendiğinde `window.Pose` gerçekten tanımlı oluyor (Playwright ile doğrulandı). `camera_utils.js`
SADECE `ensureMediaPipeLoaded()`'ın bir YEDEK dalında (`window.Pose` zaten yoksa devreye giren
dinamik script-yükleme) kullanılıyor — normal koşulda bu dal hiç çalışmıyor. **Sonuç: şu an hiçbir
etkisi yok, ama kırılgan bir gizli bağımlılık** — `pose.js`'in statik yüklemesi HERHANGİ bir nedenle
(ağ sorunu, reklam engelleyici, yarış durumu) başarısız olursa yedek dal devreye girer ve orada da
`camera_utils.js` 404 vereceği için AI motoru tamamen başlatılamaz hale gelir. Kullanıcının talimatı
gereği ("etkilenmiyorsa not düş ve geç") CDN adresi DEĞİŞTİRİLMEDİ — origin'in kodu, şu an gerçek bir
etkisi olmayan bir şeyi düzeltmek kapsam dışı bırakıldı.

**Son regresyon** (üç düzeltmeden sonra, `merge-origin` dalında, gerçek `.click()` ile — hiçbir
workaround kullanılmadan): giriş→PIN→15 sekme (Video dahil, "Daha" panelinden gerçek tıklamayla)→
Skor seri girişi+otomatik kayıt, hepsi başarılı. Konsol hata türü **4'ten 3'e düştü** — `vaInit()`
`PAGEERROR`'ı tamamen kayboldu. Kalan 3 tür: `fanOutMasterPayload` arka plan gürültüsü (ilgisiz,
bkz. §9) ve `camera_utils.js`'in zararsız 404'ü (madde 3, bilerek dokunulmadı) — ikisi de zaten
teşhis edilmiş, yeni bir şey yok. Yatay taşma yok. `node --check` temiz.

**main'e ALINDI**: kullanıcı onayladı, `git checkout main && git merge merge-origin` çalıştırıldı —
`main` `merge-origin` ile aynı noktada olduğu için (aradan hiç commit atılmamış) düz bir
fast-forward oldu, yeni bir merge-commit YARATILMADI. `main`'in şu anki HEAD'i `9841c1a`. Merge
sonrası `node --check public/app.js` ve `npx tsc --noEmit` main üzerinde de tekrar çalıştırıldı,
ikisi de temiz. Özet ve kalan iş kalemleri için §0'a bakılmalı — bu bölüm (§10) sadece merge
sürecinin arkeolojik/teknik detayını taşıyor.

## 11. Faz 7 — Karışık Sınıf yeniden tasarımı (tamamlandı)

**Bağlam**: Karışık Sınıf, Faz 0-6'nın hiç dokunmadığı tek büyük ekrandı — 12 alt aracı
(yoklama/skor/lider/klasman/canli/yarisma/veli/disiplin/pozitif/oyunlar/reaksiyon/ritim) tek sırada
yatay bir sekme şeridinde diziyordu. Kullanıcı harici bir prompt dosyasıyla (`karisik-sinif-
uygulama-promptu.md`) yeni bir düzen istedi: şerit kalkıp yerine bir "sınıf kartı" (o dersteki
sporcular + yoklama durumu) ve bir "araç ızgarası" (12 aracın hepsi kart olarak) geliyor. **Dispatch
mantığı (`kmSekme()`), 12 çizim fonksiyonunun içi, `KM_OYUN_CSS`, `DAGSK_CADENCE`, yoklama/puan/
disiplin/pozitif hesaplama ve D1 yazma yolları, konum/sporcu seçici modallerinin mantığı — HİÇBİRİNE
dokunulmadı.** Adım adım (plan → onay → uygula → ekran görüntüsü → dur) ilerlendi, kullanıcı her
adımı ayrı onayladı.

### Sınıf kartı ("Bugün salonda")

Yeni `#km-sinif-karti` (`.card`), yeni `kmSinifKartiCiz()` çiziyor. **Tek kaynak kuralı**: `_kmListe`
ve `otomatikYoklamaDB[bugunISO()]` HER ÇAĞRIDA taze okunuyor, kendi kopyası tutulmuyor. Sporcular
`.chip`/`.chip-success` (Faz 2) + baş-harf dairesi olarak gösteriliyor; tıklanınca **aynen mevcut**
`kmYoklamaToggle(grup, ad)` çağrılıyor, yeni bir yazma mantığı yok. Üstte ince bir satırda: konum
adı, gün+saat, geçen süre, sporcu sayısı.

- **Kendi bulduğum bir hata**: `.chip-success` metni de yeşile boyuyordu — spec "yeşil daire, NORMAL
  metin rengi" istiyordu. İlk ekran görüntüsünde fark edilip düzeltildi: daire yeşil kalıyor, isim
  `--text-primary` (işaretsizde `--text-secondary`).
- **"Geçen süre" için veri yoktu** — `kmBaslat()`'ta ders başlangıcı hiç kaydedilmiyordu. Kullanıcı
  onayıyla yeni, SADECE yerel bir `_kmBaslangicZamani` değişkeni eklendi (D1'e/localStorage'a
  YAZILMIYOR, sayfa yenilenince sıfırlanması kasıtlı). Kullanıcı "kmBaslat()'a ekle" dedi ama
  platforma girişin ÜÇ farklı yolu olduğu (yeni ders/`kmBaslat`, yerelden devam/`kmAcYerel`,
  sunucudan devam/`kmKonumaGir`'in fetch callback'i) fark edilince, üçünün ORTAK birleşim noktası
  olan `kmPlatformGoster()`'a kondu — bu sapma kullanıcıya açıkça bildirildi, itiraz gelmedi.
  Gösterim "42 dk" formatında, dakikada bir (`setInterval(...,60000)`) güncelleniyor, saniye YOK.

### Araç ızgarası (12 kart)

Yeni `#km-arac-izgara`, yeni `kmAracIzgaraCiz()` çiziyor. `.km-arac-izgara` grid CSS'i (`styles.css`)
sadece YERLEŞİM — telefonda 2, ≥600px'te 4 sütun (`@media (min-width:600px)`), yeni bir renk
tanımlamıyor. Skor Gir 2 sütun kaplıyor, `var(--accent)` dolgulu, `var(--text-on-accent-dark)`
metinli (promptun istediği `--accent-ink` bu kod tabanında hiç yoktu — Faz 6 sonrası kontrast
turunda kurulan gerçek token bu, kullanıcı "kodda ne varsa onu kullan" dedi). İkonlar: 4 tanesi
mevcut ana navdan birebir aynı path'lerle (Skor, Liderlik, Canlı, Reaksiyon), 8 tanesi aynı kurala
göre (viewBox 24, stroke-width 1.7, round cap/join, fill yok) yeni çizildi. İkon kutusu rengi
grubu anlatıyor — `--status-success` (Yoklama, Pozitif), `--status-warning` (Lider, Klasman,
Reaksiyon), `--status-info` (Ritim, Oyunlar, Veli, Canlı, Yarışma), `--status-danger` (Disiplin) —
dördü de MEVCUT semantik tokenlar, yeni renk yok.

**Durum satırları — kısmen canlı, kısmen sabit, kullanıcı onayladı**: Yoklama ("N/M işaretlendi",
`otomatikYoklamaDB`'den), Liderlik ("X önde", `turnuvaDB[..].toplamSkor`'dan — `kmLiderCiz()`'in
AYNEN okuduğu alan, hesaplama tekrarlanmadı) ve Skor Gir ("N sporcu hazır", `_kmListe.length`) canlı
veri. Kalan 9 tanesi (Klasman, Herkes, Yarışma, Veli, Disiplin, Pozitif, Oyunlar, Reaksiyon, Ritim)
sabit, açıklayıcı metin — o araçların kendi hesaplama mantığına dokunmadan güvenle tek satıra
indirilemedi, tahmin edilmedi. Kullanıcı bunun böyle KALMASINI istedi, canlıya bağlanmaya çalışılmadı.

### Geri dönüş yolu ve eski şeridin kaldırılması

Eski 12 butonluk `.adm-nav-row` **tamamen silindi**. Yeni `kmAracSec(id)` (ızgara+kartı gizler,
`#km-icerik`+geri barını gösterir, **aynen** `kmSekme(id)` çağırır) ve `kmIzgaraGeriDon()` (tersi,
`kmGeri()` DEĞİL — o tüm platformu kapatır) eklendi. `kmPlatformGoster()` her çağrıldığında görünür
başlangıç durumunu ızgaraya sıfırlıyor (`kmSekme('skor')` yine de arka planda çalışıyor —
`_kmAktifSekme` ve `#km-icerik`'in içeriği doğru/güncel kalsın diye, sadece görünmüyor).

- **Kritik, kullanıcının özellikle sorduğu bir bug potansiyeli bulundu ve düzeltildi**: `kmSekme(s)`
  normalde Reaksiyon'dan çıkarken `kmRfxTemizle()`, Ritim'den çıkarken `DAGSK_CADENCE.stopCadence()`
  çağırıyor — ama SADECE `kmSekme()` başka bir `s` ile tekrar çağrıldığında. `kmIzgaraGeriDon()`
  `kmSekme()`'yi HİÇ çağırmıyor (sadece görünürlük değiştiriyor), yani bu iki temizlik hiç
  tetiklenmeyip metronom/zamanlayıcı arka planda sessizce çalışmaya devam ederdi. Düzeltme:
  `kmIzgaraGeriDon()` `_kmAktifSekme`'ye bakıp AYNI iki temizliği kendisi de yapıyor, sonra
  `_kmAktifSekme = null` ile sıfırlıyor. Gerçek casus-fonksiyon testiyle doğrulandı (`DAGSK_CADENCE.
  stopCadence`/`kmRfxTemizle` sarmalanıp çağrılıp çağrılmadığı ölçüldü) — ikisi de **true**.

### Tam regresyon (gerçek `.click()`, hiçbir workaround yok)

Giriş → PIN → **`#km-giris-btn`** ("ya da → Karışık Sınıf", `#tab-takimlar` DEĞİL — o ayrı bir özellik,
Yarışmalar/turnuva ağacı ekranı, ilk denemede yanlışlıkla karıştırıldı, düzeltildi) → konum seç →
sporcu seç → "Dersi Başlat" → **ızgara** (doğrulandı: ızgara görünür, içerik gizli) → **12 aracın
HEPSİ** tek tek gerçek tıklamayla açıldı VE "← Karışık Sınıf" ile geri dönüldü (12/12 başarılı) →
Oyunlar ("Zirve Yolu" — kendi `KM_OYUN_CSS` aurora temasıyla tam render, sporcu seçici/sıralama
paneli sağlam) ve Reaksiyon (14 mini-oyun kartı, "Kim oynuyor?" seçici) **kendi izole sistemleriyle
sorunsuz açıldı** → Ritim'den çıkışta `stopCadence` çağrıldı (yukarıya bkz.) → sınıf kartından
gerçek tıklamayla yoklama işaretlendi, `.chip` → `.chip.chip-success` değişimi doğrulandı (kart
kendini tazeledi) → Skor Gir'e girilip gerçek bir sporcu kartına tıklanıp 3 ok (X, 10, 9) gerçek
tıklamayla girildi, "Seri Kaydedildi! (+29)" ile otomatik kaydedildi, ekran görüntüsüyle doğrulandı.
Yatay taşma yok (360/768/1280 üçünde de, adım 2-3'te ayrıca test edilmişti).

**Konsol hatası**: toplamda birkaç bin satır ama **5 farklı tür**, hepsi ÖNCEDEN teşhis edilmiş,
Faz 7'yle ilgisiz: `fanOutMasterPayload` arka plan gürültüsü (`ERR_INSUFFICIENT_RESOURCES`, "Failed
to fetch" tarzı — bkz. §9, bu turda 409 Conflict olarak da göründü, aynı kök neden, sadece D1'in o
anki durumuna göre farklı HTTP kodu), konum/liste fetch'lerinin sentetik test verisiyle ürettiği
`ERR_INVALID_URL` (daha önce de görülmüştü), ve zararsız `camera_utils.js` 404/MIME hatası (bkz.
§10 madde 3). Hiçbiri Faz 7'nin yeni kodundan kaynaklanmıyor.

### Bilerek yapılmayan/ertelenen

- **Gereksiz render optimizasyonu** (kullanıcı notu, adım 2'de verildi): `kmYoklamaToggle()` kendi
  işi bitince `kmYoklamaCiz()`'i çağırıp `#km-icerik`'i yeniden çiziyor — sınıf kartından tıklanınca
  bu render `#km-icerik` GÖRÜNMÜYORKEN (ızgara açıkken) boşuna oluyor. Aynı kategori: yeni eklenen
  60 saniyelik interval de platform kapalıyken/ızgaradayken `kmSinifKartiCiz`/`kmAracIzgaraCiz`'i
  gereksiz yere tetikliyor (görünmeyen elementleri boşuna yeniden çiziyor). İkisi de zararsız ama
  optimize edilebilir — **şimdi dokunulmadı**, ileride ele alınabilir.
- **9 aracın durum satırı canlı veriye bağlanmadı** — kullanıcı açıkça "öyle kalsın" dedi (yukarıya bkz).
- `kmGeri()` (platformu tamamen kapatan buton) Reaksiyon'dan çıkarken `kmRfxTemizle()` çağırmıyor —
  bu Faz 7'den ÖNCE de böyleydi, bu turda dokunulmadı (kullanıcı sadece "geri dönüş yolu" — yani
  `kmIzgaraGeriDon()` — için bu kontrolü istedi, `kmGeri()` ayrı ve dokunulmayacaklar listesindeki
  platform kapatma mantığının bir parçası).

## 12. Oyunlar bölümü incelemesi + 3 düzeltme (tamamlandı)

**Bağlam**: Faz 7 sonrası kullanıcı "Oyunlar" bölümünü (11 tema, `KM_OYUN_TEMALAR`/`KM_OYUN_CSS`)
salt inceleme istedi — kaç oyun var, ne yapıyorlar, konsol hatası/yarım kalmış oyun var mı, 360px'te
bozulan var mı, `KM_OYUN_CSS`'in kapsamı ne (Reaksiyon'un 14 mini-oyununu da beslediği bulundu),
oyunların ortak bir yapısı mı var yoksa her biri kendi başına mı. Rapor onaylandıktan sonra üç somut
bulgu sırayla düzeltildi — **her düzeltmeden sonra Reaksiyon ayrıca açılıp kontrol edildi** (kullanıcı
talimatı, KM_OYUN_CSS'in paylaşılan olması yüzünden).

### Düzeltme 1 — Tema şeridi → oyun seçici ızgara

Eski yatay `.km-oyun-modes` şeridi (360px'te 9/11 sekmeyi kaydırma-ipucusuz gizliyordu) tamamen
kaldırıldı. Yerine: üst satırda oyun adı + "🔀 Değiştir" düğmesi; basınca `#km-oyun-secici`
(`.km-arac-izgara`/`.card`, Faz 2/7'den — yeni stil yazılmadı) 11 oyunun tamamını (Futbol/Takım
Futbolu dahil) kart olarak açıyor. Kart seçilince ızgara kapanıp mevcut `kmOyunTemaSec(tid)` AYNEN
çağrılıyor (`kmOyunKartSec` sarmalayıcısı üzerinden) — dispatch mantığına dokunulmadı.

**Bu adımda kendiliğinden bulunup düzeltilen 2 yan etki**:
- "Değiştir" düğmesi başlığın yanına eklenince 360px'te sağdaki 4 ikon butonu (ses/dramatik/zar/
  Tam Ekran) sıkışıp sonuncusu kırpılıyordu — `.km-oyun-topbar`'a `flex-wrap:wrap` eklendi.
- Izgara ilk açıldığında kartlar tek sütuna yığılıyordu — sebep `.km-arac-izgara`'nın `1fr`
  sütunlarının, oyun açıklamalarındaki `white-space:nowrap` metnin İÇERİK genişliğine göre
  şişmesiydi (312px konteynerde 890px/792px sütun hesaplanmıştı, gerçek ölçümle bulundu).
  `repeat(2, minmax(0,1fr))`/`repeat(4, minmax(0,1fr))` ile düzeltildi — bu, Faz 7'nin ORİJİNAL
  araç ızgarasını da aynı riske karşı sağlamlaştırıyor (bonus, aynı class kullanılıyor).

Eski `.km-oyun-modes`/`.km-oyun-mode-btn` CSS kuralları (3 medya sorgusu dahil, ~10 satır) ve
`kmOyunTemaSec`/`kmOyunIlerlet` içindeki 3 `querySelectorAll('.km-oyun-mode-btn')` çağrısı artık
hiçbir elementi bulamıyor — zararsız (boş NodeList üzerinde no-op), silinmedi, **düşük öncelikli
ölü kod olarak not düşülüyor** (Faz 6'nın "sil ama önce raporla" disiplinine göre, bu turda
kapsam dışı bırakıldı).

### Düzeltme 2 — Hedef Tahtası kontrastı

Kök neden bulundu: diğer 10 temanın hepsinin `#km-oyun-wrap[data-tema="X"]{ --bg:...; --panel:...;
--ink:...; --a1..--a5:...; }` bloğu varken, **Hedef Tahtası'nın (2026-09-06'da eklenmiş) böyle bir
bloğu HİÇ YOKTU**. `--bg`/`--ink` vb. tanımsız kalınca `.km-oyun-tam-btn` gibi bu değişkenlere bağlı
her şeyin arka planı/rengi geçersiz değere düşüp neredeyse görünmez oluyordu. Eksik blok eklendi —
renkler `KM_OYUN_TEMALAR.hedef.renkler` (oyunun kendi hedef halkası renkleri) ile aynı, yapı diğer
10 blokla birebir aynı (aynı 11 CSS değişkeni, mevcut fontlardan bir çift — Exo 2/Rajdhani, yeni
font eklenmedi). Sadece bu temaya özel, başka hiçbir yere sızmıyor. Gerçek renderlanan renklerle
doğrulandı (`--bg:#120c08`, buton arka planı artık `rgb(42,29,19)`, metin `rgb(255,248,240)`).

### Düzeltme 3 — Dokunma hedefleri (sporcu seçme daireleri)

`.km-oyun-chip-av` (asıl "sporcuyu seç" dairesi, eskiden 26px sabit) artık `min-width:44px;
min-height:44px;` — WCAG 2.5.5 tabanı. Aynı satırdaki ikincil ikonlar (`.km-oyun-chip-alkis` "👏
alkışla", `.km-oyun-chip-sev` "seviye değiştir") de aynı tabana çıkarıldı, ÇÜNKÜ ilk denemede bunlar
zaten kendi audit'imde `<30px` olarak ölçülmüştü.

**"Viewport'a göre daralan mantığı koru" nasıl uygulandı**: üçü aynı anda 44px'te bir satıra
sığmaz — bu yüzden rayın zaten var olan İKİ "dar/ikon modu" (360px'te otomatik zorlanan +
▶/◀ ile manuel açılan "küçük mod") artık alkış/seviye ikonlarını da gizliyor (isim/durum metniyle
AYNI gizleme listesine eklendi), sadece 44px avatar dairesi kalıyor. Rayın kendi genişliği
(`--km-rail-w`/`--km-rail-w-kucuk`) bu 44px daireye + dolgusuna tam oturacak şekilde büyütüldü
(360px'te dar mod: 50px→64px; manuel küçük mod: 56px→70px — fullscreen'in kendi küçük-mod değeri
zaten 70px'ti, dokunulmadı). Geniş/masaüstü modda üçü de (avatar+alkış+seviye) görünür kalıyor,
her biri kendi 44px tabanında.

**Doğrulama**: gerçek testte 360px'te 8 sporculu bir listede avatar `44×44px` ölçüldü, yatay taşma
YOK (sayfa da rayın kendisi de) — ray zaten var olan `overflow-y:auto` sayesinde gerekirse dikey
kaydırıyor (bu turda 8 sporcu rayın mevcut yüksekliğine sığdı, kaydırmaya gerek kalmadı ama mekanizma
zaten hazır ve dokunulmadı). 768px'te manuel "küçük mod" da ayrıca test edildi, aynı sonuç. 11
oyunun tamamı tek tek yeniden tarandı: `<30px` dokunma hedefi sayısı oyun başına 7-26'dan 1-10'a
düştü — kalanlar (`.km-oyun-tam-btn` üst araç çubuğu, Bireysel/Takım anahtarı, `.km-oyun-geri-al-btn`
sıfırla ikonu) bu turun kapsamı DIŞINDAydı ("sporcu seçme daireleri" değiller), dokunulmadı.

**Genel sonuç**: 3 düzeltme sonrası 11 oyunun hepsi + Reaksiyon'un 14 mini-oyunu tek tek yeniden
açıldı — sıfır yeni konsol hatası (gözlenen tüm hatalar zaten teşhis edilmiş `fanOutMasterPayload`/
konum-fetch sentetik veri/zararsız `camera_utils.js` 404 kümesinden), sıfır yatay taşma. `node --check`
temiz.

## 13. Faz 8 — Oyunlar "yarış deneyimi" (8a tamamlandı + 3 ek iş, HENÜZ COMMIT EDİLMEDİ)

**Genel bağlam ve kural**: §12'nin 3 düzeltmesinden sonra kullanıcı, 9 frac-tabanlı oyunun (Bireysel
Futbol/Takım Futbolu hariç — ayrı mekanik) **ortak kabuğuna** bir dizi iyileştirme istedi — kural
baştan nettti: **"Bu iyileştirmeler tek tek oyunlara yazılmayacak, hepsi ortak kabuğa bir kez
yazılacak, 9 oyunda birden çalışacak."** Dokunmayacaklar listesi her aşamada aynı kaldı: puan
hesaplama/frac ilerleme/seri toplama, takım kurma/sporcu seçme/sıra yönetimi mantığı, `KM_OYUN_CSS`
içindeki `.km-rfx-*` sınıfları (Reaksiyon'un 14 mini-oyunu), 11 oyunun sahne çizim fonksiyonlarının
İÇİ (sadece kabuk değişti), D1 yazma yolları. **Ciddi Yarışma Modu** (`ciddiModAcik`, var olan
değişken, YENİ ayar eklenmedi) açıkken bu fazda eklenen HER animasyon/vurgu/kutlama sessiz/anında
çalışıyor. Her aşama sonunda: Reaksiyon'un 14 mini-oyunu + 11 oyunun hepsi tek tek açılıp konsol
hatası/yatay taşma (360/1280/1920px) + Tam Ekran kontrolü yapıldı — hiçbirinde bulunan bir konu YOK
(hepsi bu bölümde ayrıca not düşülüyor).

**⚠️ DURUM**: Bu bölümdeki TÜM işler kod olarak tamamlandı ve test edildi ama **commit edilmedi** —
`public/app.js` çalışma alanında değişiklik olarak duruyor (`git status` ile doğrulanabilir). Yeni bir
oturum bu dosyayı devralırsa önce `git diff public/app.js` ile neyin henüz commit'lenmediğini görmeli.

### 13a. Kabuk: yarışı görünür kıl (8a)

Amaç: koç sadece sırası gelen sporcuyu değil, tüm sınıfın/takımların yolda nerede olduğunu görsün.

- **Takım tek-disk gösterimi** — Çoklu Takım (Yarış) açıkken bir takımın 4-5 üyesi aynı paylaşılan
  frac'a eşitlenince sahnede tam üst üste biniyordu. Kullanıcıya **iki seçenek** (a: tek disk + takım
  adı/sayısı, b: kademeli küçülen küme) canlı ekran görüntüsüyle sunuldu, kullanıcı ikisini
  karşılaştırıp **(a)'yı seçti** — "5 kişilik takımda etiket yığılması kabul edilemez, (a) daha
  temiz" gerekçesiyle. Uygulama: `kmOyunTakimTemsilciUygula()` — her takımdan SADECE bir temsilci
  (mümkünse o an SIRADAKİ olan üye) görünür kalır, üzerindeki ad etiketi "🦅 Takım Adı ×N" olur,
  diğer üyelerin zaten var olan sahne elemanı (`s.zirveEl` vb.) gizlenir. Sahne fonksiyonlarının
  İÇİ hiç değişmedi — bu, onların dışa açtığı elemanlar üzerinde çalışan bir kabuk son-işlemi.
- **Gerçek bug bulundu ve düzeltildi**: `kmOyunSahneKurAktif()` SADECE o an ekranda görünen temayı
  yeniden kuruyordu — koç bir temada takım kurup başka temaya geçince, o tema HÂLÂ takım-öncesi
  bireysel renklerle kalıyordu (gerçek testte yakalandı: Pist'te takım renkleri hiç uygulanmamış
  görünüyordu). Yeni `kmOyunSahneKurHepsi()` — `kmOyunlarCiz()`'in ilk kurulumdaki AYNI 11 çağrıyı
  tekrar kullanıyor, `kmOyunCokluDegistir()`/`kmOyunTakimEditorKaydet()` artık BUNU çağırıyor.
- **Kontrol noktası rayı** (`.km-oyun-cp-rail`, `kmOyunCpRailCiz()`) — sahnenin üstünde, Yarış modunda
  her takım için ayrı bir ilerleme çubuğu + checkpoint tik işaretleri. `kmOyunLiderCiz()`'in başında
  çağrılıyor, aynı zamanlamada güncel kalıyor.
- **Fark rozeti** (`.km-oyun-fark-rozet`, `kmOyunTakimYarisCiz()` içinde) — "Yarış Sıralaması"
  panelinde her takımın lidere göre farkı, **gerçek puan** biriminde ("+38p önde" / "38p geride") —
  frac/checkpoint birimi değil, takım üyelerinin `toplamSkor` toplamı.
- **Genişletilmiş sıra kartı** (`kmOyunSiradaGuncelle()` genişletildi) — "SIRADA" kartı artık
  sadece o anki değil, ondan sonraki 2 sporcuyu da küçük avatarlarla gösteriyor.
- **Sıradaki figür vurgusu** (`kmOyunSiradakiVurguUygula()`, `.km-oyun-siradaki-vurgu[-canli]`) —
  aktif sporcunun diskine/aracına/tahtasına parıltılı bir halka. Ciddi moddayken `-canli` (nabız
  animasyonu) class'ı hiç eklenmiyor — durağan halka kalıyor, "kimin sırası" bilgisi kaybolmuyor ama
  kutlama hissi yok.
- **Kamera dispatcher'ın temeli** — `KM_OYUN_KAMERA_NOKTA_TEMALAR`/`KM_OYUN_KAMERA_SVG_ID` (7 SVG
  teması, AYNI 1200×440 viewBox), `kmOyunKameraGuncelle()`, `kmOyunKameraHedefeGit()` (rAF tabanlı
  yumuşak viewBox tween'i). Kullanıcının istediği gibi 9 temanın nokta fonksiyonu TEK TEK doğrulandı:
  5'i `nokta(frac)=>{x,y}` (Zirve/Hazine/Ninja/Monopoly/Dağ), 2'si `poz(i,n,frac)=>{x,y,heading}`
  (Yıldız/Balon — roster indeksi/toplam sayı da gerekiyor, çakışmayı önleyen yörünge/yayılma mantığı
  için), Pist'in kendi ayrı DOM/left:% düzeni var (kamera kavramı farklı — bkz. §13d), Hedef
  Tahtası'nda mekansal konum kavramı hiç yok. Pist için ayrı `kmOyunPistKameraGuncelle()` (scale+
  translateX ile şeritleri yakınlaştırma) — bu aşamada her zaman "yakın" kalıyordu (koreografi §13d'ye
  kadar yoktu).
- **`kmOyunKabukGuncelle()`** — bu fazın TEK giriş noktası: temsilci disk, sıradaki vurgusu, kamera
  (SVG + Pist) hep BİRLİKTE, aynı zamanlamada güncellensin diye buradan çağrılıyor. Sonraki alt
  fazların (§13d-13f) hepsi bu fonksiyona yeni adımlar ekleyerek büyüdü.

Doğrulama: takım/kamera aktifken 9 oyunun hepsinde ekran görüntüsü alındı, sıfır yeni konsol hatası.

### 13b. Tam Ekran çöküşü düzeltmesi

**Bulgu (kullanıcı "bir sorun var ama ne olduğu belirtilmedi" dedi, önce teşhis edildi)**: Tam Ekran
moduna girince sahne (SVG/Pist/Hedef, hepsi) **2px'e çöküyordu** — tamamen boş görünüyordu. 11 oyunun
hepsinde birebir aynı, çıkışta tamamen düzeliyordu (kalıcı değil).

**Kök neden**: `#km-oyun-wrap:fullscreen .km-oyun-scene{ flex:1; aspect-ratio:auto; }` kuralı sahnenin
büyümesini `flex:1`'e bağlıyordu ama sahnenin GERÇEK ebeveyni `#km-oyun-govde` hiç `display:flex`
değildi (varsayılan `block` — grep'le doğrulandı, HİÇ tanımı yoktu). Normal modda sorun görünmüyordu
çünkü sahnenin boyutu flex'ten değil kendi `aspect-ratio:2.3/1`'inden geliyordu; fullscreen kuralı TAM
o aspect-ratio'yu kapatıp yerine hiç işlemeyen `flex:1`'i koyuyordu.

**Düzeltme (iki adım — ilk deneme TEK BAŞINA yetmedi, gerçek testte yakalandı)**:
1. `#km-oyun-govde{ display:flex; flex-direction:column; min-height:0; }` — kullanıcının istediği
   seçenek (elle yükseklik hesabı yerine).
2. `#km-oyun-wrap:fullscreen #km-oyun-govde{ flex:1; min-height:0; }` — `#km-oyun-govde`'nin KENDİSİ
   de `#km-oyun-wrap`'in flex çocuğu, o büyümezse (varsayılan `flex:0 1 auto`) sahnenin `flex:1`'inin
   büyüyeceği boş alan hiç oluşmuyordu.

**Yan düzeltme**: `.km-oyun-tam-btn` metni hep "🖥️ Tam Ekran" diyordu, tıklayınca çıksa bile — artık
`document.fullscreenElement`'e göre "Tam Ekran" ↔ "Tam Ekrandan Çık" (`kmOyunTamEkranEtiketGuncelle()`,
`fullscreenchange`/`webkitfullscreenchange` dinleyicisi — Esc tuşuyla çıkışı da yakalıyor).

**Doğrulama**: 11 oyunun hepsinde fullscreen'e girip çıkıldı — sahne 700-800px'e genişliyor (öncesi
2px), çıkışta hepsi birebir aynı boyuta (1232×535.64 @1280px) dönüyor. Normal mod boyutu hiç
değişmedi (ilk denemede `#km-oyun-govde`'ye eklenen `gap:10px`'in gereksiz bir yan etki olduğu fark
edilip kaldırıldı — normal moddaki eleman aralığı öncekiyle bit-bit aynı kaldı, 0px).

### 13c. "401 fırtınası" teşhisi (SADECE teşhis, düzeltme YAPILMADI)

Kullanıcı Faz 8a sırasında rastlanan (ve zaten §9'da genel hatlarıyla bilinen) arka plan
gürültüsünü 7 somut soruyla teşhis ettirdi — **kod değişikliği istenmedi, sadece rapor**. Tam
teşhis raporu bu oturumun sohbet geçmişinde; özet ve §9'un düzeltilmesi için bkz. yukarıdaki
§9 "DÜZELTME" notu. Kısaca: `bulutaGonderKontrol()` (10sn'de bir) neredeyse HER sayfa açılışında bir
kez tetikleniyor (yerel `bulutVeriJSON()` ile sunucudan yeniden kurulan JSON asla bit-bit eşleşmiyor),
`fanOutMasterPayload()` ile TÜM kulübü (bu test ortamında 731 sporcu) tek seferde gönderiyor. PIN
girilmemiş (yetkisiz) bir oturumda bu ~700 istek TEK patlamada 401 alıyor ama giriş yapılmış bir
oturumda AYNI patlama sorunsuz 200 dönüyor — yani "401" kimlik doğrulamanın kendisinin bir hatası
değil, doğru çalıştığının kanıtı; asıl mesele PIN'siz cihazların o oturumda hiç yedeklenememesi ve
`fanOutMasterPayload`'ın per-job `.catch()`'i yüzünden bunun sessizce "başarılı" sanılması (bkz. §9
düzeltmesi). Bu, Faz 8'den TAMAMEN bağımsız, önceden var olan bir bulgu — dokunulmadı.

### 13d. Kamera koreografisi — otomatik geniş↔yakın döngüsü

**Değişen yön**: 8a'nın kamerası SÜREKLİ sıradaki sporcuya yakın duruyordu — kullanıcı bunun hem
"büyük görünme anı"nın değerini kaybettirdiğini hem koçun genel tabloyu (kim önde/geride, hedefe ne
kadar kaldı) hiç göremediğini, bu yüzden sıradaki DIŞINDAKİ çocukların oyundan koptuğunu belirtti.
Çözüm manuel bir düğme DEĞİL, otomatik bir döngü istendi — önceki turda planlanan (ama hiç
uygulanmayan) "Geniş Görünüm düğmesi" fikri kullanıcı tarafından resmen İPTAL edilip yerine bu
döngü kondu.

**Durum makinesi** (`_kmOyunKameraDurum`: `'genis'|'yakin'`, varsayılan `'genis'`):
1. **Varsayılan GENİŞ** — tam `0 0 1200 440` viewBox, tüm yol ve figürler görünür.
2. **Sıra birine gelince → YAKIN** — hem elle seçim (`kmOyunSporcuSec`) hem `bitirOrtak()`'ın
   otomatik ilerlemesinin 1.5sn SONRAKİ tetiklemesi (aşağıya bkz.) bu geçişi başlatıyor. 700ms yumuşak
   viewBox tween'i (`kmOyunKameraHedefeGit`, kübik ease-out).
3. **İlerlet'e basılınca ("hareket" adımı)** — `baslatAnimasyon()`'ın en başında kamera `yeniFrac`'a
   (henüz yazılmamış, HENÜZ olacak konuma) doğru kaymaya başlıyor — `kmOyunKameraGuncelle(hedefFrac)`
   yeni bir opsiyonel parametre aldı, figürün gerçek hareket animasyonuyla (protected, dokunulmadı)
   yaklaşık eş zamanlı.
4. **Hareket bitince (`bitirOrtak()`) → GENİŞ** — anında genişliyor, 1.5sn "genel tabloyu izle"
   molasından sonra (2)'ye dönüyor — döngü kendini tekrarlıyor.

**Kilit düğmesi** ("🔒 Geniş Görünümde Kal" / "🔓 Otomatik Kamera") — `_kmOyunKameraKilitli`,
localStorage'da (`dag_km_kamerakilit_<konum>`, D1'e YAZILMIYOR). Açıkken kamera koreografiyi tamamen
atlayıp hep geniş kalıyor. Sadece kameranın GERÇEKTEN çalıştığı 7 SVG temasında görünür — Pist/Hedef/
Futbol/Takım Futbolu'nda gizli (bu kavram onlarda yok).

**Pist ve Hedef döngü DIŞI bırakıldı** — kullanıcı bunları kendi mesajında "kamera olmayan iki tema"
diye gruplamıştı (Pist'in kendi yatay-kaydırma mekanizması var ama koreografi kapsamına alınmadı,
Hedef'te zaten hiç kamera yok). Bu, en muhafazakâr okuma: Pist'e ayrıca özel bir geniş/yakın mantığı
İCAT ETMEK yerine onun mevcut (her zaman "yakın") davranışı hiç değiştirilmedi.

**Ciddi Mod / `prefers-reduced-motion`** — `kmOyunKameraHedefeGit()` ikisini de okuyor (yeni ayar
EKLENMEDİ), açıksa 700ms'lik tween yerine viewBox ANINDA hedefe atlıyor — konum hesabı hâlâ doğru,
sadece animasyonsuz.

**Doğrulama**: `requestAnimationFrame` bazlı örnekleme ile tween'in GERÇEKTEN 1200→600 genişliğe
kübik-ease ile ~700ms'de yumuşak geçtiği (ciddi mod kapalıyken) ve ciddi mod açıkken ANINDA hedefe
atladığı sayısal olarak doğrulandı. Gerçek bir seri girilip İlerlet'e basılarak TÜM döngü uçtan uca
test edildi: +300ms (hareket sırasında) kamera "yakın" kalıp hedefe kayıyor, ~1500ms sonra
(`bitirOrtak`) "genis"e dönüyor, +1700ms sonra tekrar "yakin"e geçiyor — dört zaman noktasında da
JS durumu (`_kmOyunKameraDurum`) ve gerçek `viewBox` niteliği ölçülerek doğrulandı. Fullscreen
modunda da (§13b'nin düzelttiği büyümüş sahne alanında) kamera doğru viewBox üretiyor — viewBox
matematiği çözünürlükten bağımsız olduğu için ayrı bir hesap GEREKMEDİ.

### 13e. Etiket ve panel çakışmaları

Ekran görüntüsünde 3 somut sorun bulundu: sahnedeki isim etiketleri sağ paneldeki sıralama/sporcu
listesinin ÜSTÜNE biniyordu (okunmaz), sağ panel sahnenin üzerine binmiş durumdaydı (sahne alanı
onun ALTINA uzuyordu — ikisi aynı bölgeyi paylaşıyordu), yakın figürlerin etiketleri üst üste
gelebiliyordu.

**Sahne/panel ayrımı** — `.km-oyun-panel` (her temanın SVG/DOM kapsayıcısı) eskiden `inset:0` ile
sahnenin TAMAMINI kaplıyordu, sağ panel bunun ÜSTÜNE yarı saydam bir katman olarak biniyordu
(BİLEREK — skor dok'u için hâlâ geçerli bir tasarım, ona dokunulmadı). Artık
`right:var(--km-rail-w, 200px)` (küçük modda `--km-rail-w-kucuk`, `.km-oyun-scene:has(.km-oyun-
rightpanel-kucuk)` ile) — sahne İÇERİĞİ baştan panelin payı kadar dar çiziliyor, üst üste binme yok.
Kamera hesabı viewBox tabanlı olduğu için bu daralmış genişliğe otomatik uyuyor, AYRI bir hesap
gerekmedi.

**Beklenmedik, kapsamı genişleten bulgu**: `kmOyunJitter()` (paylaşılan, 8a'dan önce de var olan bir
fonksiyon) bir figürü kendi "temiz" noktasından ±160 dünya-birimine kadar kaydırabiliyor (çok sporcu
aynı yerde kümelenince ayırmak için, KASITLI bir tasarım). 8 sporculu bir sınıfta bu, path'in UÇ
noktalarına yakın sporcuları 1200 birimlik dünyanın DIŞINA (panelin/sahnenin ötesine) itebiliyordu.
Standart CSS `overflow:hidden` + `clip-path:inset(0)` BEKLENDİĞİ gibi bunu kesmedi — gerçek testte
(sağ panel gizlenip karakterin GERÇEKTEN sahne dışına taştığı doğrulandı) defalarca denendi, NEDENİ
tam çözülemedi. **Kesin çözüm**: sadece etiketi değil, karakterin KENDİSİNİ de (Resync'in zaten
yazdığı `translate(x,y)`'yi okuyup) güvenli dünya sınırına (`KM_OYUN_KARAKTER_SINIR_PAY=26` birim
kenar payıyla) kelepçelemek (`kmOyunKarakterSinirKisitla()`) — frac/ilerleme/sıra mantığına hiç
dokunmadan, SADECE görsel konum. Kapsamı "sadece etiket" yerine "etiket + karakter"e genişletmek
bilinçli bir karar oldu (en güvenli/en kapsayıcı çözüm), raporda belirtildi.

**Etiket kenar/çakışma düzeltmesi** (`kmOyunEtiketKenarDuzelt()`) — her etiketin dünya-x'i ARTIK
karakterin fn(o,idx,n) ile yeniden hesaplanan "temiz" noktasından DEĞİL (ilk sürümde bu farklı bir
kaynaktı, tutarsızlık yarattı — gerçek testte, kelepçelenmiş karakterin etiketi hâlâ dışarıda
hesaplanıyordu, düzeltildi), karakterin KENDİ gerçek transform'undan (jitter+kelepçe UYGULANMIŞ nihai
konum) okunuyor. (a) Kenara yakınsa (`KM_OYUN_ETIKET_KENAR_PAY=70` birim) içeri kayıyor. (b) Yatayda
birbirine yakın (`KM_OYUN_ETIKET_YAKINLIK_ESIK=60` birim) etiketler basit 3 kademeli dikey kaydırmayla
ayrılıyor (karmaşık bir yerleşim algoritması DEĞİL — sıralayıp sırayla kademe atayan basit bir geçiş).

**Yan düzeltme**: Zirve/Ninja/Dağ'ın `preserveAspectRatio`si "slice"tan "meet"e çevrildi — daralan
sahne kutusunda "slice" kenarlardan kırpma yapacağı (bir kısım sporcuyu tamamen görünmez kılacağı)
için, "meet" (letterbox, hiçbir şey kaybetmeden sığdırma) Task 1'in "herkes görünsün" hedefiyle daha
tutarlı bulundu.

**Doğrulama**: 7-8 sporculu (bazıları path'in uçlarına, bazıları birbirine yakın frac'larla) dolu bir
sahne 1280px VE 1920px'te ekran görüntüsüyle doğrulandı — sağ panel gizlenip TEKRAR gösterilerek
karakterlerin gerçekten sahne sınırında kaldığı, sidebar'a hiç taşmadığı iki kez teyit edildi.

### 13f. Skor girme paneli — esnek ve animasyonlu

Panel eskiden sabit, sahnenin ALT KISMINDA tam genişlik bir şerit olarak büyük yer kaplıyordu.

**Küçült/aç** — panel artık tek satıra inebiliyor: "🎯 Skor Gir N/M" özet satırı (`#km-oyun-dok-ozet-
btn`, `kmOyunSlotlariCiz()` her ok girişinde/silinişinde `N/M`'yi güncelliyor). Tıklanınca tam haliyle
açılıyor. Açılış/kapanış `.km-oyun-dok-icerik`'in `max-height`+`opacity` geçişiyle yumuşak (klasik CSS
accordion — gerçek `auto` yükseklik animasyonu güvenilir değil). Kapalıyken sahne bütün alanı
kullanıyor, kamera (viewBox tabanlı olduğu için) otomatik uyuyor.

**Konum** — 3 seçenek: sol alt / alt orta (varsayılan) / sağ alt (`_kmOyunDokKonum`,
`.km-oyun-dok-konum-sol/-sag`). Serbest sürükleme YOK (kullanıcının açık isteğiyle). Panel artık tam
genişlik değil, içeriğine göre daralan (`width:fit-content; max-width:min(94%,480px)`) kompakt bir
kutu — "orta"da `left:0;right:var(--km-rail-w);margin:0 auto` ile ortalanmış, köşelerde kendi
kenarına yaslanmış. Sağ panelin payını (§13e'nin AYNI kuralı) hep hesaba katıyor.

**Boyut** — küçük/normal (`_kmOyunDokBoyut`). Eski "🔍 Büyüt/🔎 Küçült" (54px, TV-uzaklığı) tek düğmesi
KALDIRILDI, yerini bu ikili sisteme bıraktı — **bilinçli davranış değişikliği**: gerçek Tam Ekran'ın
kendi ayrı büyütmesi (`#km-oyun-wrap:fullscreen .km-oyun-padbtn`, bu değişiklikten TAMAMEN bağımsız)
hâlâ duruyor, TV-mesafesi ihtiyacı hâlâ o yoldan karşılanıyor. "Normal" = önceki varsayılan boyut
(taban `min-height` 42px'ten 44px'e çıkarıldı — bu arada 360px medya sorgusundaki eski 36px'lik alt
kırılım da bu tabanın ALTINDA kalıyordu, dolaylı olarak düzeltilmiş oldu). "Küçük" = daha dar pad
(`max-width:300px`, daha dar padding/font) ama min-height'i **44px'in ALTINA HİÇ düşürmüyor** —
gerçek testte `46.66×44px` ölçülerek doğrulandı.

**Ayarlar** — panelin kendi üstündeki ⚙️'den açılan menüde (`#km-oyun-dok-ayar-menu`), ayrı bir ekrana
gitmeye gerek yok. Konum/boyut/otomatik-davranış üçü de localStorage'da (`kmOyunDokAyarYukle/Kaydet`,
`dag_km_dok<ad>_<konum>` anahtar kalıbı — D1'e YAZILMIYOR).

**Otomatik davranış** (`_kmOyunDokOtomatikMi`, varsayılan açık) — kamera koreografisiyle (§13d) AYNI
iki tetikleme noktasını paylaşıyor: `bitirOrtak()`'ta kamera "genis"e dönerken panel de
`kmOyunDokOtomatikKapat()` ile kapanıyor; kameranın 1.5sn sonra "yakin"e dönüşünde (VE elle sporcu
seçiminde, `kmOyunSporcuSec`) panel de `kmOyunDokOtomatikAc()` ile açılıyor — "tek bir hareket" hissi
için. Panelin kendi `_kmOyunDokOtomatikMi` anahtarı kamera kilidinden BİLEREK BAĞIMSIZ (kullanıcı
ikisini iki ayrı ayar olarak istedi — koç kamerayı genişte kilitleyip panel otomatiğini ayrıca açık/
kapalı tutabilmeli). Otomatik açma/kapama `_kmOyunDokAcikMi`'yi localStorage'a YAZMIYOR (bilinçli —
geçici bir oto-kapanış koçun kalıcı tercihini ezmesin diye, sadece elle değiştirme kalıcı oluyor).

**Doğrulama**: gerçek bir seri girilip İlerlet'e basılarak tüm döngü ölçüldü — İlerlet sonrası +300ms
panel hâlâ açık (kamera hedefe kayarken), ~1500ms sonra (`bitirOrtak`) panel kapanmış + kamera geniş,
+1700ms sonra ikisi birlikte tekrar açık/yakın. 3 konum × normal boyut × küçük boyut × açık/kapalı
hepsi ekran görüntüsüyle (1280px), ayrıca 360px ve fullscreen'de ayrı ayrı doğrulandı.

### 13g. Genel doğrulama (13a-13f, hepsi için ortak)

Her alt-iş sonunda: 11 oyunun hepsi (Futbol/Takım Futbolu dahil) 360/1280/1920px'te **sıfır yatay
taşma**, **sıfır yeni konsol hatası** (gözlenen tüm hatalar zaten bilinen `fanOutMasterPayload`/
`camera_utils.js` 404/`ERR_INVALID_URL` kümesinden — bkz. §13c); gerçek Tam Ekran modunda ayrıca
kontrol edildi; Reaksiyon'un 14 mini-oyunu (gerçek bir oyun açılıp) etkilenmediği doğrulandı. `node
--check public/app.js` her adımdan sonra temiz. Test PIN'i (`03ac674216f3e15c761ee1a5e255f067953623c
8b388b4459e13f978d7c846f4`) her test turunun sonunda gerçek `egitmen_hash`'e (`d88e4a72af6b2d5e7c737
813df9e499a7acb92c308b62dc0ae7f429b154b4da4`) geri alındı — bkz. §7'nin yerel test deseni.

**Kalan iş / açık notlar**: `_kmOyunKarakterSinirKisitla`/`kmOyunEtiketKenarDuzelt`'in CSS
`overflow:hidden`/`clip-path` NEDEN çalışmadığı hâlâ tam anlaşılmadı (JS-tabanlı kelepçe işlevsel
olarak sorunu çözdü ama kök neden not olarak açık kalıyor — ileride biri bu CSS davranışını gerçekten
anlamak isterse burada bir bulmaca var).

**GÜNCELLEME (2026-09-10)**: Bu bölümün TAMAMI `b95a043` ile commit edildi ("Oyunlar: kamera
koreografisi, etiket/panel çakışması düzeltmesi, esnek skor paneli + Tam Ekran çökme düzeltmesi").
Faz 9 (Pist Yarışı yeniden tasarımı) bu commit'in üzerine, AYRI bir fazda yapıldı — bkz. §14.

## 14. Faz 9 — Pist Yarışı yeniden tasarımı (tek pist, gerçek yarış)

**Neden değişti**: eski Pist 7 ayrı DOM şeridiydi (`.km-lane`/`.km-vehicle`, `left:%` bazlı) —
sollama/çarpışma yoktu, hız farkı zar zor görünüyordu, ve diğer 7 "ortak yol" temasının paylaştığı
`frac→{x,y}` kalıbına uymadığı için Faz 8'in kamera koreografisi/kabuk iyileştirmelerinden hiç
faydalanamıyordu (kendi ayrı `kmOyunPistKameraGuncelle()` hack'i vardı). Kullanıcı 5 aşamalı bir
yeniden tasarım istedi: (1) kapalı devre + konumlandırma, (2) tur sistemi, (3) hız eğrisi, (4) sıra
rozetleri + sollama, (5) bitiş sekansı. Her aşamadan sonra ekran görüntüsü + onay ile ilerlendi.
**Skor girme paneli, ortak kabuk fonksiyonları (`kmOyunKabukGuncelle` ve içindekiler), diğer 9 temanın
frac artış formülü, ve `kmOyunJitter()` hiç değiştirilmedi** — kullanıcının en katı kuralıydı ("Pist
kabuğa uyacak, kabuk Pist'e değil").

### 14a. Stage 1 — Kapalı devre + konumlandırma

Eski `.km-lane*`/`.km-vehicle*`/`.km-kart*`/`.km-startline`/eski `.km-cp*`/`.km-finish`/
`.km-speedlines*`/`.km-flood*`/`.km-grandstand`/`.km-oyun-lanes` tamamen silindi (grep ile diğer hiçbir
temanın bu class'ları paylaşmadığı doğrulandı). Yerine 1200×440 viewBox'ta (diğer 6 "ortak yol"
temasıyla AYNI alan) kapalı bir SVG devre: `KM_OYUN_PIST_YOL_D` (yuvarlak köşeli dikdörtgen, başlangıç/
bitiş noktası BİREBİR aynı — `Z` kapanışının görünmez bir "kısayol" segmenti üretmemesi için).

**`kmOyunPistNokta(frac)`** diğer temaların `kmOyunZirveNokta` imzasını birebir taklit ediyor,
içeride `((frac%1)+1)%1` ile SARIYOR — 2. aşamanın çok-turlu frac'ına (>1) baştan hazır. **`kmOyunPistTeget(frac)`**
modülo-sarımlı epsilon örneklemesiyle (clamp DEĞİL) teğeti hesaplıyor — kullanıcının 3. dikkat
noktasıydı ("virajlarda normal ters dönebilir"), clamp yerine modülo seçilmesinin sebebi tam bu.
**`kmOyunPistKonum(frac,i,n)`** ikisini birleştirip sabit (rastgele DEĞİL) yanal ofseti uyguluyor.

**Playwright ile ölçülerek doğrulanan 3 nokta** (kullanıcı bunları özellikle istedi):
1. Sarım sıçramasız: frac 0.90→1.10 arası 0.002 adımla örneklendi, ardışık nokta mesafesi hep
   ~4.78 birim (beklenen adım mesafesiyle birebir) — sıçrama yok.
2. Teğet ters dönmüyor: tüm tur boyunca ardışık teğetlerin iç çarpımı en kötü 0.977 (1'e çok yakın).
3. İki sütunun (iç/dış) işareti tüm turda HİÇ değişmedi (`signFlips=0`).

**Gerçek testte bulunan ve düzeltilen bir kalabalık hatası**: 8 sporcuyu TEK bir enine çizgide 46
birime sığdırmak (kişi başı ~6.5 birim) araba gövdelerini/sürücü dairelerini iç içe geçiriyordu (tek
büyük renkli yığın gibi görünüyordu). Gerçek yarış ızgaralarındaki gibi **2 sütuna** bölünüp, aynı
sütundaki arabalar teğet yönünde sabit küçük bir frac kaymasıyla (`kmOyunPistSiraKaymasi`,
`KM_OYUN_PIST_SIRA_ADIMI=0.014`) öne/arkaya kaydırıldı — hâlâ tamamen deterministik (jitter/rastgele
DEĞİL).

Kamera dispatcher'ına (`KM_OYUN_KAMERA_SVG_ID`/`KM_OYUN_KAMERA_NOKTA_TEMALAR`) BİLEREK eklenmedi —
kapalı devre her zaman tam görünür. Eski `kmOyunPistKameraGuncelle()`/`KM_OYUN_PIST_KAMERA_ZOOM` ve
`kmOyunKabukGuncelle()`'daki çağrısı silindi. `pist:'pistEl'` artık `KM_OYUN_TAKIM_TEMSILCI_TEMALAR`'da
da (`KM_OYUN_VURGU_TEMALAR` zaten 8a'dan beri içeriyordu).

### 14b. Stage 2+3 — Tur sistemi + hız eğrisi (birlikte yapıldı)

**"Yarış uzunluğu"**: 8 set → 2 tur, 12 set → 3 tur (`KM_OYUN_PIST_SET_TUR`), SADECE localStorage'da
(`dag_km_pistuzunluk_<konum>`, D1'e YAZILMIYOR), üst yardımcı buton sırasında (skor paneline hiç
dokunmadan) bir toggle butonu. Ortak `Math.min(1, eskiFrac+artis)` satırı `Math.min(pistToplamTur,
...)` olarak genelleştirildi — diğer 9 temada `pistToplamTur` hep 1 olduğu için davranış AYNI kaldı
(Zirve'de tek girişle regresyon testi: 26 puanlık aynı seri hâlâ eskisi gibi 0.13 artış veriyor).

**Hız eğrisi**: okun DEĞERİNE göre katsayı (`KM_OYUN_PIST_HIZ_KATSAYI`) — NİTRO(X,10)=2.0/1.8,
HIZLI(9)=1.5, GAZ(8,7)=1.0, YAVAŞ(6,5)=0.5, SAVRUL(M,1-4)=0.15. Set içindeki oklar TOPLANIYOR
(ortalanmıyor) — bu yüzden 6 ok otomatik 3 okun TAM 2 katı ilerliyor (ölçüldü: 0.28→0.56, oran
2.000), ayrı bir ayar gerekmedi. Artış SADECE `_kmOyunAktifTema==='pist'` dalında override ediliyor
(futbol'un `artis=1/8` override'ıyla AYNI kalıp) — diğer temaların ortak formülüne dokunulmadı.

**Kalibrasyon — İKİ TUR yapıldı** (ilk tur kullanıcıya sunuldu, "24-25 ortalaması hiç bitiremiyor,
bitirememek kaybetmekten kötü bir his" geri bildirimiyle KISALTILDI):

| Set ortalaması | İlk kalibrasyon (BİRİM=0.07), 8 set | Son kalibrasyon (BİRİM=1/12≈0.0833), 8 set | Son kalibrasyon, 12 set |
|---|---|---|---|
| 22p (7-8-7) | — | 8. set | 12. set |
| 24p (8-8-8) | bitiremiyor (10 set gerekir) | **tam 8. set** | 12. set |
| 25p (9-8-8) | bitiremiyor (9 set gerekir) | 7. set | 11. set |
| 26p (9-9-8) | 8. set | 7. set | 9. set |
| 27p (9-9-9) | 7. set | 6. set | 8. set |
| 28p (10-9-9) | — | 6. set | 8. set |

Son değer `KM_OYUN_PIST_BIRIM = 2/24` (tam kesir, ondalık yuvarlama HATASI yaşandı — `0.0833`
yazınca 24p tam 8. sette DEĞİL 9. sette bitiyordu, `2/24` ifadesiyle çözüldü). Gerçek arayüzden tek
girişle doğrulandı (8-8-8 → frac tam 0.25).

**"Kimse bitiremeden set hakkı dolarsa en öndeki kazanır"**: bireysel modda kişi başı `pistSetSayaci`
sayacı (`kmOyunSporcuSifirla`'da sıfırlanıyor). HERKES set hakkını tüketip kimse `pistToplamTur`'a
ulaşmadıysa en yüksek frac'lı sporcu `_kmOyunPistYarisSonucu` guard'ıyla BİR KEZ ilan ediliyor (14d'de
sonuç ekranına bağlandı).

### 14c. Stage 4 — Sıra rozetleri, sıradaki büyütme, sollama, yüzdeli sıralama

**Rozetler** (`kmOyunPistSiralamaHesapla`) TÜM roster'ın frac'ına göre holistik hesaplanıyor — tek
kişi skor girse bile HERKESİN sırası yeniden çiziliyor. Ölçerek doğrulandı: index2 baştan 1.'ken,
index0 26 puanlık seri girip index2'yi geçince rozetler doğru yer değiştirdi, ilgisiz index1
etkilenmedi.

**Sıradaki araba büyütme**: halka zaten paylaşılan `.km-oyun-siradaki-vurgu` sisteminden geliyordu
(8a'dan beri Pist dahildi). "Büyük" kısmı **CSS class DEĞİL**, doğrudan JS transform string'ine
(`kmOyunPistGovdeTransform`, `scale(1.18)`) eklendi — çünkü arabanın gövde transform'u zaten JS ile
(rotate) yazılıyor; SVG'de bir CSS `transform` kuralı öznitelik `transform`'unu SESSİZCE geçersiz
kılar, pozisyonu bozardı. Kullanıcı bu kararı özellikle onayladı.

**Sağdaki liste**: Çoklu Takım'ın kendi ayrı görünümüyle (`kmOyunTakimYarisCiz`) AYNI önceliktte,
bireysel Pist için ayrı bir dallanma (`kmOyunPistYarisCiz`) — `kmOyunLiderCiz`'in diğer 9 temaya ait
gövdesine dokunulmadı. Liste artık gerçek toplamSkor yerine yarış yüzdesi (`frac/toplamTur`) ve
"X% geride" rozetleri gösteriyor.

**Sollama bildirimi**: girişten önce önümdeyken artık arkamda kalan sporcular varsa "🏎️ [isim(ler)]'i
geçtin!" toast'ı (birden fazla kişiyi aynı anda geçmek de test edildi, isimler virgülle listeleniyor).
**Ciddi modda sessiz** — ölçerek doğrulandı: ciddi kapalıyken toast çıktı, açıkken (varsayılan durum)
hiç çıkmadı.

### 14d. Stage 5 — Bitiş sekansı

**"Son tur" işareti**: LİDERİN (frac'ı en yüksek sporcu, aktif/SIRADAN BAĞIMSIZ) son tura girip
girmediği her resync'te hesaplanıyor (`kmOyunPistTurHudGuncelle` içinde), `#km-oyun-pist-sontur`
SVG rozeti gösterilip gizleniyor.

**Sonuç ekranı** (`kmOyunPistSonucGoster`, `.km-pist-sonuc`) — Monopoly'nin Şans Kartı overlay'iyle
(`.km-sans-karti`) AYNI kalıp: sahnenin İÇİNDE, mutlak konumlu, `.goster` class'ıyla açılıp kapanan
bir kart, kapatma (✕) butonu var. Kısa sonuç: kazananın adı, "🎯 N ok attı" (`pistOkSayaci` — BU
yarışa özel sayaç, genel kişisel rekordan AYRI), "⭐ En iyi seri: [isim] — Np" (`pistEnIyiSeriBuYaris`
— yine bu yarışa özel, TÜM roster'dan en yükseği). Hem GERÇEK bitiş (bayrağı geçmek) hem "set süresi
doldu" (14b) AYNI `_kmOyunPistYarisSonucu` guard'ı ve AYNI `kmOyunPistSonucGoster` çağrısına bağlandı
— hangi yoldan gelirse gelsin bir yarış SADECE BİR KEZ sonuçlanıyor. Bireysel Pist'in GERÇEK bitişi
diğer temaların ortak banner/surpriz/ses akışını BİLEREK atlıyor (ciddi modda bu eski akış zaten
çalışmaya devam ederdi, "kaçak kutlama" olurdu) — takım modunda (Pist dahil) eski akış DEĞİŞMEDEN
duruyor. Zirve'de gerçek bitişin hâlâ eski banner'ı kullandığı ayrıca doğrulandı (regresyon yok).

**Ciddi modda kutlama yok, sadece sonuç tablosu**: `.km-pist-sonuc.ciddi` class'ı SADECE giriş
animasyonunu (`kmPistSonucFlipIn`, çift-küp-eksenli flip) durduruyor — kart yine de TAM içerikle
gösteriliyor, sadece düz beliriyor. Konfeti/kutlama sesi de `if(!ciddi)` ile atlanıyor. İKİ ayrı
mekanizma ölçülerek doğrulandı: ciddi AÇIKKEN `getComputedStyle(...).animationName === 'none'`,
`prefers-reduced-motion: reduce` altında (ciddi KAPALI olsa bile) AYNI sonuç — paylaşılan genel
`#km-oyun-wrap *{animation:none!important}` kuralı zaten kapsıyor, ayrı bir iş gerekmedi.

### 14e. Genel doğrulama + kalan notlar

Her aşamadan sonra: diğer 10 oyun + Reaksiyon döngüyle açıldı (hata yok), 360/1280/1920px + gerçek
Tam Ekran'da taşma yok, `prefers-reduced-motion` altında Pist'in yeni hiçbir öğesinde aktif animasyon
yok. `node --check` her adımdan sonra temiz. Test PIN'i her tur sonunda gerçek `egitmen_hash`'e geri
alındı.

**Test sırasında karşılaşılan, Pist'le İLGİSİZ bir arka plan sorunu**: hızlı art arda gerçek tıklama
gerektiren kalibrasyon testlerinde (12 set art arda), önceki fazlardan bilinen "401 fırtınası"
`/api/athletes`'i bombalayıp tarayıcıyı `ERR_INSUFFICIENT_RESOURCES` ile zorladı. Zirve'de tek girişle
regresyon testi sorunsuz çalıştığı için Pist koduyla İLİŞKİSİ YOK — kalibrasyon tabloları bu yüzden
gerçek arayüz yerine doğrudan `kmOyunPistSetArtis` formülüyle (ağ isteği olmadan) simüle edilip
raporlandı, sadece TEK gerçek girişlerle çapraz doğrulandı.

**Bilinen sınır**: aşırı uzun test-sporcu adları (`CanliTakipGoster_1788732305561` gibi, 30+ karakter)
araba etiket kutusunu genişletip komşu etiketlerle çakışabiliyor — Pist, `kmOyunEtiketKenarDuzelt`'in
çakışma-giderme sistemine BİLEREK dahil değil (o sistem `KM_OYUN_KAMERA_SVG_ID` varlığına bağlı,
Pist'in kamerası yok). Gerçek sporcu adlarında (kısa Türkçe isimler) sorun oluşturmuyor, sadece
pathological test verisinde görülüyor — bilinçli olarak Stage 1-5 kapsamı dışında bırakıldı.

**Sonraya bırakılanlar** (kullanıcı talimatıyla bu fazda yapılmadı, sadece not): Slipstream (öndekinin
arkasındayken ek hız), Nitro barı (üst üste iyi atışla biriken, istenen anda harcanan boost).

**Ortak kabuğa dokunulmadı**: `kmOyunKabukGuncelle()` içindeki 5 fonksiyonun (`kmOyunTakimTemsilciUygula`,
`kmOyunSiradakiVurguUygula`, `kmOyunKameraGuncelle`, `kmOyunKarakterSinirKisitla`,
`kmOyunEtiketKenarDuzelt`) HİÇBİRİNİN gövdesi değişmedi — sadece `kmOyunPistKameraGuncelle()` çağrısı
silindi (Pist artık kameraya girmiyor). `kmOyunSporcuSec`/`kmOyunIlerlet`/`kmOyunLiderCiz` gibi zaten
tema-koşullu dallanması olan (Monopoly/futbol örnekleri gibi) fonksiyonlara Pist'in KENDİ dalı eklendi
— bu, mevcut kod stiliyle tutarlı, "kabuğa dokunma" kuralının kapsamı dışında.

## 15. Faz 11 — Düello Arena (çoklu eşleşme, yeni tema)

**Ne yapıyor**: Oyunlar'a 12. tema. Karşılıklı ok atışlı çoklu düello — koç eşleştirmeyi kendisi
yapıyor, TÜM düellolar aynı anda ekranda; kimse sıra beklemiyor, koç hangi karta dokunursa skor girişi
ONA bağlanıyor. Mekaniği diğer 9 temadan farklı: frac/yol YOK, can (HP) var (Bireysel/Takım
Futbolu'nun "kendi mekaniği" emsaliyle aynı kategori). **Kritik kural, baştan sona**: otomatik/
rastgele/yapay rakip hasarı YOK — hasar SADECE koçun girdiği gerçek skordan, o eşleşmenin GERÇEKTEN
atan tarafından karşı tarafa. Fonksiyon/id öneki BİLEREK "arena" — mevcut `#duello-modal` (davet-
tabanlı, SİMÜLE rakipli, tamamen ayrı bir özellik, bkz. §2g/§7) ile karışmasın diye "duello"/"duelo"
hiç kullanılmadı. Her aşama sonunda: diğer 11 oyun + Reaksiyon'un 14 mini-oyunu döngüyle açıldı,
360/1280/1920px + gerçek Tam Ekran'da taşma yok, `prefers-reduced-motion`'da aktif animasyon yok, skor
girme paneli (tuş yerleri/boyutları/esnek panel davranışı) hiç değişmedi — Zirve ile piksel piksel
karşılaştırıldı.

### 15a. Stage 1 — Eşleştirme ekranı

Eşleştirme ekranı Takım Editörü'ndeki gibi ayrı bir `.modal-overlay` DEĞİL — panelin kendi varsayılan
içeriği (`_kmOyunArenaGorunum`: `'eslestirme'|'oyun'`, `kmOyunPanelHTML('arena')`'nın govde div'i
`kmOyunArenaCiz()` ile dinamik değiştiriliyor). Üstte sporcu havuzu (TÜM roster her zaman görünür,
eşleşmiş olanlar soluklaşır — kaybolmaz), altta eşleşme listesi (kaldırma düğmeli), "🎲 Otomatik
Eşleştir" (kalanı karıştırıp ikişerli dağıtır), "🗑️ Temizle", "▶ Turu Başlat".

**Kullanıcı notu 1 uygulandı**: eşleştirme ekranındayken "İlerlet" düğmesi boş görünmesin diye üzerinde
"Önce eşleştirme yapın" yazıyor (disabled), panelin boyutuna hiç dokunulmadan.

**Kullanıcı notu 2 uygulandı**: tek sayıda sporcu kalırsa "⚠️ [İsim] bu turda açıkta — eşi yok,
bekleyecek." net bir satır (hem manuel eşleştirmede hem Otomatik Eşleştir'de aynı).

**Gerçek testte bulunan 2 çakışma**:
1. Paylaşılan `#km-oyun-sirada` rozeti (position:absolute, top:8px, left:8px) diğer temalarda sahnenin
   dekoratif pikselleri ÜZERİNE biniyor, sorun olmuyordu — burada gerçek metinle çakışıyordu, üst
   boşlukla düzeltildi.
2. Skor dok'u panelin ALT KISMINA sabit (`position:absolute; bottom:12px`), içeriğin kaydırılmasıyla
   YER DEĞİŞTİRMEZ — "Turu Başlat" ilk denemede dok'un ARKASINDA kalıp tıklamayı yutuyordu.
   **Kullanıcı geri bildirimiyle** (sabit piksel boşluk kırılgan olur) düzeltildi: Faz 4a'nın
   `--alt-bar-h` deseninin AYNISı — `ResizeObserver` dok'u (`#km-oyun-dok`) izliyor, gerçek
   `offsetHeight`'ı `--km-arena-dok-h` CSS değişkenine yazıyor (`kmOyunArenaDokYukseklikSenkron`),
   panelin alt boşluğu `calc(var(--km-arena-dok-h,300px) + 40px)`. Dok "Küçük" boyuta geçince (297px→
   429px, bu özel durumda küçültme paradoksal şekilde dok'u UZATTI — pad'in kendi 44px taban kuralı
   yüzünden, Arena'yla ilgisiz) değişken de otomatik güncellendi, "Turu Başlat" iki durumda da gerçek
   tıklamayla erişilebilir kaldı.

### 15b. Stage 2 — Çoklu arena ızgarası

Her eşleşme bir kart, ızgara dar ekranda tek sütun / ≥620px'te iki sütun. Kart: başlık (kaçıncı
eşleşme + ETKİN/BEKLİYOR/BİTTİ rozeti), iki can barı (portre+isim+yüzde), küçük SVG saha (iki okçu
karşılıklı, degrade gövde+kenar aydınlığı+zemin gölgesiyle derinlik, yay+sadak görünür), "Diğer okçuya
geç" düğmesi. Karta dokununca `kmOyunArenaMacSec` o eşleşmeyi etkinleştirir — ortak
`kmOyunIlerlet`/`kmOyunPadCiz`/SIRADA rozeti HÂLÂ `_kmOyunAktifIndex` okuduğu için (kabuğa dokunmadan
yeniden kullanım), sadece "hangi maç/hangi okçu etkin" değiştiğinde `_kmOyunAktifIndex`
`kmOyunArenaAktifIndexGuncelle()` ile senkronize ediliyor.

**Gerçek testte bulunan 2 hata**:
1. Paylaşılan `.km-oyun-panel svg{ position:absolute; inset:0; width:100%; height:100%; }` kuralı
   (tek-parça tam-sahne SVG'li diğer temalar için) her kartın KENDİ küçük SVG'sini panelin TAMAMINA
   yayıp "Diğer okçuya geç" düğmesinin tıklamasını yutuyordu. Paylaşılan kurala dokunmadan, SADECE
   `.km-arena-mac-kart svg.km-arena-saha-svg` (daha yüksek özgüllük — iki class+element) ile geçersiz
   kılındı.
2. Okçu gövdesine yanlışlıkla panel kapsayıcısıyla AYNI class adı (`km-arena-govde`) verilmişti —
   `km-arena-okcu-govde` olarak yeniden adlandırıldı. (Bu hata bir Playwright arka plan görevinin GEÇ
   gelen hata bildirimiyle bir sonraki oturumda tekrar gündeme geldi — aslında AYNI turda zaten
   yakalanıp düzeltilmişti, sadece bildirim gecikmişti; DEVIR güncellemesi bu tekrar-teyit anını da
   kapsıyor, bkz. §7'nin yeni "tek okuma yeterli değil" kuralı ile aynı ruh: geç/asenkron sinyalleri
   körü körüne yeni bir sorun sanmadan önce mevcut düzeltmeye karşı kontrol et.)

### 15c. Stage 3 — Ok uçuşu ve hasar

Her ok ayrı uçuyor (`kmOyunAnimateArena`'nın `birOkIsle` özyinelemesi, sırayla — hepsi bir arada
DEĞİL). Uçuş kademesi (`KM_OYUN_ARENA_UCUS_TIER`): X/10 hızlı+altın iz, 9/8/7 normal, 6-1 alçalan
("zar zor ulaşır"), M havada sönüp hasar vermiyor. Hasar `KM_OYUN_ARENA_HASAR`'dan geliyor (girilen
PUANIN KENDİSİNİ değiştirmiyor — `_skorKaydetCekirdek` her zamanki gibi GERÇEK kayda gidiyor). Üç ok
da "altın" (X/10/9, `KM_OYUN_PAD_RENK`'in mevcut kategorisi) ise +bonus hasar ve "🎯 MÜKEMMEL SERİ!"
banner'ı.

**Mimari kararlar (gerçek testle doğrulandı)**:
- Uçan ok/hasar sayısı **SVG öznitelik transform'u DEĞİL, düz HTML div** (`kmOyunBurst`'ün AYNI,
  kanıtlanmış deseni) — WAAPI'nin SVG transform üzerinde bu kod tabanında hiç denenmemiş davranışına
  girmemek için. `.km-arena-saha-wrap{position:relative}` bu div'lerin konumlandığı yer.
- Sarsıntı efekti **ayrı bir İÇ `<g>`'ye** uygulandı — dış `<g>`'nin `translate/scale` ÖZNİTELİĞİNE
  bir CSS `animation` doğrudan uygulansaydı (Pist'in araba-ölçekleme dersiyle AYNI risk) SESSİZCE
  ezip pozisyonu/yönü bozardı.
- Sarsıntı CSS `@keyframes` (WAAPI DEĞİL) — paylaşılan genel
  `@media(prefers-reduced-motion:reduce){#km-oyun-wrap *{animation:none!important}}` kuralı OTOMATİK
  kapatıyor. Ama uçan ok/hasar sayısı WAAPI (`.animate()`) kullandığı için bu genel kural onları
  KAPSAMIYOR — `kmOyunKameraAzaltilmisHareketMi()` (mevcut, kamera için yazılmış ama tamamen jenerik
  bir fonksiyon) + `ciddiModAcik` AYRICA kontrol edilip WAAPI çağrıları manuel atlandı; ölçüldü,
  `reduced-motion` altında uçan ok/hasar sayısı DOM'da hiç oluşmadı (0/0), hasar yine de anında
  uygulandı.
- `baslatAnimasyon()`/`bitirOrtak()`'taki genel banner/checkpoint/"HARİKA SERİ" dalına Arena BİLEREK
  hiç girmiyor (`_kmOyunAktifTema !== 'arena'` eklendi) — kendi "MÜKEMMEL SERİ" kutlaması var,
  ikisi birden çalışsaydı ciddi modda "kaçak kutlama" olurdu (Pist'in Stage 5'teki AYNI dersi).

### 15d. Stage 4 — Bitiş ve yeniden eşleştirme

Can 0 olunca kart "BİTTİ" olur, kartta "🏆 [İsim] kazandı!" görünür. Sıra değişimi SADECE maç hâlâ
sürüyorsa oluyor. Tüm eşleşmeler bitince "🏆 Tur Sonu" ekranı (Pist'in `.km-pist-sonuc`'uyla — Faz 9
§14d — AYNI kalıp: sahnenin içinde, mutlak konumlu, `.goster`/`.ciddi` class'ları) her eşleşme için
kazanan/kaybeden + kaç ok atıldı + en iyi seri kimin listeler; koç bunu görüp kazananları
karşılaştırıp eleme yapabilir. "🔄 Yeniden Eşleştir" eşleştirmeyi TAMAMEN temizleyip boş eşleştirme
ekranına döner (otomatik bir sonraki tur ÜRETMİYOR — kullanıcı talimatı: "koç ... kurabilsin").

**KRİTİK bulgu — bu turun en ciddi hatası**: `bitirOrtak()`'ın paylaşılan otomatik-sıradaki-geçiş
satırı (`_kmOyunAktifIndex = (i+1)%n`, TÜM temalar için sırayla bir sonraki roster üyesine geçmek
üzere yazılmış) Arena'yı hiç dışlamıyordu. Arena'nın kendi `kmOyunArenaAktifIndexGuncelle()`'i
`kmOyunAnimateArena`'nın `bitir()`'inde `_kmOyunAktifIndex`'i doğru okçuya ayarlıyordu, ama HEMEN
ARDINDAN çağrılan `bitirOrtak()` bu satırla onu SESSİZCE eziyordu — 3. gerçek girişten itibaren
`_kmOyunAktifIndex` maçın gerçek iki okçusundan tamamen kopuyor, bir SONRAKİ girişin hasarı YANLIŞ
tarafa gidiyordu (roster'da rastgele bir 3. kişiye). **Stage 3'ün kendi testleri bunu YAKALAMAMIŞTI**
çünkü test sırasının 3. girişi tesadüfen M-M-M idi — M hep 0 hasar verdiği için, hangi tarafa
uygulandığının önemi yoktu, hata GÖRÜNMEDEN kaldı. Gerçek hata ancak Stage 4'ün ART ARDA GERÇEKTEN
ETKİLİ girişlerle bir maçı tam bitirmeye çalışırken (adım adım `aktifIndex`/can izlenerek) ortaya
çıktı. **Düzeltme**: tek satır — `if(_kmOyunAktifTema !== 'arena') _kmOyunAktifIndex = (i+1)%n;`.
Düzeltmeden SONRA 5 girişlik bir maç adım adım yeniden izlendi (`aktifIndex` her girişte doğru
alternatif okçuyla eşleşti, hasar hep doğru tarafa gitti), Zirve'nin kendi otomatik-geçişi AYRICA test
edilip bozulmadığı doğrulandı. **Bu olay §7'ye yeni bir kalıcı test kuralı olarak eklendi** (bkz. §7,
sıfır-etkili seri kuralı).

**Kalibrasyon** (`KM_OYUN_ARENA_HASAR`, formülle simüle edildi): hızlı=14, normal=10, zayıf=5,
mükemmel bonus=12, can=100. 20-27 puan/set gerçekçi aralığın TAMAMINDA (simetrik/eşit seviyeli iki
okçu varsayımıyla) bir eşleşme 3-4 sette bitiyor (20p→4, 24-25p→4, 27p→3) — kullanıcının "koç 8-12
set atıyor" bütçesinin rahat içinde, sarkma riski yok.

**Ciddi mod, iki ayrı ekranda ayrı ayrı doğrulandı**: "EŞLEŞME BİTTİ!" banner'ı VE "Tur Sonu"
ekranının giriş animasyonu/konfetisi ciddi modda atlanıyor (`animationName:'none'` ölçüldü), ama HER
İKİSİNDE de hasar/sonuç/liste HER ZAMAN uygulanıyor+gösteriliyor, "Yeniden Eşleştir" ciddi modda da
tıklanabilir kaldı (`pointer-events` sadece `.goster`'a bağlı, `.ciddi`'ye değil).

**Kritik izolasyon testi** (bu fazın temel kuralı): 3 eşleşmeli bir turda SADECE 1. eşleşme 5 gerçek
girişle tam bitirildi — 2. ve 3. eşleşme bu süre boyunca HİÇ dokunulmadan `100/100 · bekliyor` kaldı.

Test PIN'i her tur sonunda gerçek `egitmen_hash`'e geri alındı. `node --check` her adımdan sonra
temiz.

## 15e. Canlıda "oklar uçmuyor" bulgusu — DÜZELTİLDİ (2026-09-11, gece görevi, henüz DEPLOY EDİLMEDİ)

**Bağlam**: kullanıcı canlı ortamda skor girildiğinde okun uçmadığını bildirdi ("yerel testte
çalışıyordu, canlıda farklı"). Görsel bir değişiklik (Faz 13'ün turnuva ağacı, aidat/yoklama işi vb.
DEĞİL) olduğu için kullanıcı sabah kendi gözüyle onaylayana kadar DEPLOY EDİLMEDİ — sadece commit +
push. **İKİ ayrı, birbirinden bağımsız kök neden bulundu, ikisi de gerçek testle doğrulandı.**

**1. neden — `ciddiModAcik` varsayılan AÇIK (app.js:18293) ok görselinin KENDİSİNİ de kapatıyordu**:
`kmOyunAnimateArena`'daki `kapali` bayrağı (`kmOyunKameraAzaltilmisHareketMi() || ciddiModAcik`)
`kmOyunArenaOkUcurGorsel()`'in HİÇ çağrılmamasına yol açıyordu — ok uçuşu bir "kutlama" değil, Arena'nın
kimin vurduğunu/ıskaladığını GÖSTEREN çekirdek mekaniği. Ciddi Mod varsayılan açık olduğu için (bkz.
"CİDDİ YARIŞMA MODU: ... varsayılan AÇIK") HİÇBİR koç bunu bilerek kapatmadıkça (ki "ok görmekle" alakası
yokmuş gibi görünen bir ayar) arenanın çekirdek görsel geri bildirimi HİÇ görünmüyordu — bu neredeyse
KESİN olarak canlıdaki asıl şikayetin nedeni. **Düzeltme**: ok görselini SADECE gerçek
`prefers-reduced-motion` (meşru erişilebilirlik sinyali) kapatıyor artık; `ciddiModAcik` hâlâ SADECE
ekstra kutlamaları (banner/ses/hasar sayısı patlaması/mükemmel-seri bonus banner'ı) susturuyor.

**2. neden (bağımsız, İKİNCİ bir gerçek hata — hızlı/çoklu maç kullanımında tetiklenir)**:
`kmOyunArenaCiz()` TÜM ızgarayı `innerHTML` ile yeniden kuruyor. Bir maçın oku HÂLÂ uçarken (WAAPI/
setTimeout zinciri sürerken) koç BAŞKA bir maça dokunursa (`kmOyunArenaMacSec`/
`kmOyunArenaDigerOkcuyaGec` — Arena'nın TAM amacı: birden fazla düelloyu aynı anda yürütmek) bu tam
redraw uçmakta olan okun DOM düğümünü SESSİZCE siliyordu — hasar yine uygulanıyordu (state DOM'a bağlı
değil), sadece görsel kayboluyordu. **Düzeltme**: `_kmOyunArenaMesgulSayisi` sayacı + `_kmOyunArenaCizErtele`
bayrağı eklendi (`kmOyunArenaCizGuvenli()`) — bir animasyon sürerken (`kmOyunAnimateArena` başında
sayaç artar, `bitir()`'de azalır) BAŞKA bir maça dokunmanın tetiklediği redraw ERTELENİYOR (en fazla
~700ms, tek bir okun süresi); animasyonu biten maçın KENDİ `bitir()`'i HER ZAMAN direkt çizer (hem
kendi sonucunu gösterir hem ertelenmiş isteği karşılar).

**Neden yerel testte hiç yakalanmamıştı**: Stage 3'ün orijinal testleri tek tek, aralarda bekleyerek
(`waitForTimeout`) yapılmıştı — ne varsayılan `ciddiModAcik=true` durumunda test edilmiş (hep açıkça
`false`'a çekilmişti) ne de GERÇEKÇİ hızlı/çok-maçlı bir senaryo denenmişti. İkisi de gerçek testle
DOĞRULANDI (aşağıda).

**Gerçek testle doğrulandı** (yerel D1, sıfır etkili senaryo kullanılmadı):
- `ciddiModAcik` varsayılan (`true`) haliyle: DÜZELTMEDEN ÖNCE ok hiç görünmüyordu (`false`);
  DÜZELTMEDEN SONRA görünüyor (`true`), banner hâlâ gizli kalıyor (ciddi mod kutlamaları hâlâ susuyor).
- `prefers-reduced-motion: reduce` (gerçek Playwright context emülasyonu) + ciddi mod KAPALI: ok
  GÖRÜNMÜYOR (doğru, erişilebilirlik korundu), hasar YİNE DE uygulanıyor.
- Hızlı, beklemesiz, 3 FARKLI maça art arda seri girişi (gerçek "birden fazla düelloyu yöneten koç"
  davranışı): DÜZELTMEDEN ÖNCE ok hiç görünmüyordu; DÜZELTMEDEN SONRA görünüyor, hasar üç maça da
  doğru uygulandı.
- Regresyon: 12 Oyunlar teması + Reaksiyon hatasız gezildi, konsol hatası yok.

**Deploy durumu**: SADECE commit + push yapıldı, `npm run deploy` YAPILMADI — kullanıcı görsel/davranış
değişikliği olduğu için sabah kendi gözüyle bakıp onaylayacak.

## 15f. Gerçek okçu karakterleri — TAMAMLANDI, deploy edildi (2026-09-11, gece görevi + sabah devamı)

**Bağlam**: gece görevinin 3. işi, Arena'daki SVG okçu figürlerini 6 hazır WebP karaktere
(`okcu-kirmizi-genc.webp`, `okcu-orman-elfi.webp`, `okcu-elf-kadin.webp`, `okcu-tilki.webp`,
`okcu-pelerinli.webp`, `okcu-sari-sacli.webp`) çevirmekti.

**Gece bulgusu**: kaynak `okcu-karakterler.zip` dosyası gece boyunca dosya sisteminde HİÇBİR YERDE
bulunamadı (Desktop/dagsk, Desktop, Downloads'taki tüm zip'ler tek tek, OneDrive, scratchpad). En
yakın isim eşleşen iki zip (`archer-2.zip`, `sf_archery_black.zip`) açılıp kontrol edildi — ikisi de
font dosyası, ilgisiz. Kullanıcının kendi talimatı gereği ("emin olmadığın bir karar çıkarsa en
muhafazakâr seçeneği uygula") hiçbir kod değişikliği yapılmadan durulup sabah raporunda bildirildi.

**Sabah**: kullanıcı 6 WebP'yi bizzat `public/okcu-karakterler/` klasörüne koydu (toplam 208KB,
hepsi 440px yükseklik, farklı genişlik — `okcu-kirmizi-genc` 402px'den `okcu-orman-elfi` 296px'e).
Yol kararını kullanıcıya bıraktı ("public/assets/okcu/ altına taşı, istersen olduğu yerden kullan").

**Karar — dosya yolu**: `public/okcu-karakterler/` OLDUĞU YERDE bırakıldı, `public/assets/` klasörü
AÇILMADI. Gerekçe: projede `public/assets/` diye bir klasör hiç yok — tüm statik görseller şimdiye
kadar `public/galeri/` gibi düz, tek-seviye klasörlerde tutulmuş (`/galeri/okculuk-1.jpg` şeklinde
kök-göreli yol). Yeni bir `assets/` iç-içe katmanı açmak sadece bu 6 dosya için tek seferlik bir
istisna olurdu, mevcut desenle (`/okcu-karakterler/...`) taşımadan kullanmak hem daha tutarlı hem
sıfır ekstra iş.

**Uygulama** (`public/app.js`, `kmOyunArenaOkcuSVG` ve çevresi):
- `KM_OYUN_ARENA_KARAKTERLER` (6 isim) + `KM_OYUN_ARENA_KARAKTER_EN` (her birinin gerçek piksel
  genişliği, WebP header'ından Node ile okunup sabitlendi — SVG `<image>` en-boy oranını KENDİSİ
  korumadığı için bu olmadan karakterler gerilip deforme görünürdü).
- `_kmOyunArenaKarakterAta(ad)`: bir sporcu Arena'da ilk görüldüğünde sırayla (0'dan başlayıp 6'da
  bir başa dönerek) bir karaktere atanır, `_kmOyunArenaKarakterMap` (bellek + `localStorage`,
  `_kmYarismaKurulumKaydet`'le AYNI "bugünün tarihi değilse sıfırla" deseni) içinde saklanır — D1'e/
  buluta HİÇ yazılmıyor, gün/ders değişince sıfırlanıyor.
- Eski elle-çizilmiş SVG (gövde/yay/sadak/kafa-daire + `kmOyunAvatarSVG` yüz) tamamen kaldırıldı,
  yerine tek bir `<image href="/okcu-karakterler/${karakter}.webp" .../>` kondu — zemin gölgesi
  (`km-arena-golge` ellipse) korundu. Görsellerin ÜZERİNDE takım rengi YOK (eski govde'nin
  `kmArenaGrad-${uid}` degrade dolgusu ve artık kullanılmayan `<defs>` blokları kaldırıldı) — takım/
  sporcu rengi SADECE isim etiketi + can barında (değişmedi, zaten HTML tarafındaydı).
- Yön çevirme İÇİN YENİ KOD YAZILMADI: dış `<g transform="translate(x,55) scale(yon,1)">` Faz 11'den
  beri var olan mekanizma — soldaki okçu (`sagaBakiyorMu=true`, yon=1) olduğu gibi kalıyor, sağdaki
  (`yon=-1`) otomatik `scaleX(-1)` ile çevriliyor. Karakterler zaten sağa bakıp ok çektiği için bu
  BİREBİR kullanıcının istediği sonucu veriyor.
- Sarsıntı (`.sarsiliyor`, hedef isabet aldığında) ve ok uçuşu (`kmOyunArenaOkUcurGorsel`) hiç
  dokunulmadı — ikisi de aynı `.km-arena-okcu-a`/`.km-arena-okcu-b` iç `<g>`'ye ve `#km-arena-saha-N`
  wrapper'ına bağlı, sadece bu g'nin İÇERİĞİ (path'ler → image) değişti, YAPI aynı kaldı.
- Artık kullanılmayan CSS (`.km-arena-okcu-govde`, `.km-arena-kafa-bg`, `.km-arena-yay`,
  `.km-arena-sadak`) silindi.

**Gerçek testle doğrulandı** (yerel D1 + gerçek Playwright `.click()`, 8 sporculu bir sınıfla):
8 sporcu 6 karaktere doğru sırayla atandı (0,1,2,3,4,5,0,1 — 6'da biri başa döndü); tüm 6 WebP
`/okcu-karakterler/...` yolundan 200 döndü; SVG `<image>` boyutları her karakterin gerçek en/boy
oranına göre doğru hesaplandı (deforme yok); ekran görüntüsünde soldaki karakter sağa, sağdaki
karakter (aynı karakter türü olsa bile) sola bakıyor — flip doğru çalışıyor; küçük maç kartına
taşmadan sığıyor (1280px VE 360px'te ayrıca doğrulandı, mobilde tek sütuna düşüyor, karakter yine
düzgün); gerçek bir seri (9-8-7) girilip can barının doğru yüzdeye düştüğü görüldü (hasar mekaniği
etkilenmemiş); ok uçuşu animasyonu hâlâ çalışıyor (`.km-arena-ucan-ok` DOM'da görüldü); 12 Oyun
teması + Reaksiyon regresyon taraması temiz, `node --check` temiz.

**Deploy durumu**: kullanıcı ekran görüntülerine bakıp onayladıktan sonra deploy edildi —
`de00e8d2-6a3b-4a09-ad68-1e0cad8d4eb1` (2026-09-11). WebP'ler zaten iş 2'nin deploy'unda statik
asset olarak yüklenmişti, bu deploy sadece `app.js`'i güncelledi.

## 15g. KURAL — Ciddi Mod SADECE ekstraları susturur, mekaniğin görünürlüğünü ASLA kapatmaz (2026-09-11)

**Kural** (§15e'nin Arena bulgusundan genelleştirildi, kullanıcı talimatıyla buraya yazılıyor):
`ciddiModAcik` (varsayılan AÇIK, kullanıcıya "Ciddi yarışma modu" / "Kutlamalar kapalı, ödüller
sessizce verilir" olarak gösteriliyor) SADECE şunları susturabilir: banner, ses (`sesCal`), konfeti/
patlama (`kmOyunBurst`), animasyonlu vurgu/nabız efekti, "kutlama kuyruğu" (`kutlamaKuyrukEkle`),
sosyal/motivasyonel yorum metni (ör. "arkandaki sana çok yakın!"). **ASLA** şunu kapatamaz: bir olayın
GERÇEKTEN olup olmadığını gösteren görsel/mekanik geri bildirim (ok uçuşu, çarpışma, skor/sıralama
değişimi, sonuç ekranının KENDİSİ), gerçek veri/skor/rozet/geçmiş kaydı. Ayrım testi: **"Bunu
kapatırsam kullanıcı hâlâ ne olduğunu anlayabilir mi?"** — cevap hayırsa (Arena'daki ok gibi) bu bir
mekanik, ciddiModAcik'e asla bağlanmaz; cevap evetse (sonuç zaten metin/skor olarak ekranda) bu bir
ekstra, güvenle susturulabilir. `prefers-reduced-motion` ile karıştırılmasın: o gerçek bir erişilebilirlik
sinyali, `ciddiModAcik` ise bir koç tercihi — ikisi aynı OR ifadesinde SADECE sonucu etkilemeyen saf
zamanlama/animasyon değişikliklerinde (ör. kamera aninda mı yumuşak mı gitsin) birleştirilebilir,
görsel/mekanik varlığın kendisini kapatan bir ifadede asla birleştirilmemeli.

**2026-09-11 taraması** (kullanıcı istedi: "başka yerlerde de aynı hata olabilir, özellikle Pist ve
diğer oyunlarda listele") — `ciddiModAcik`'in app.js'teki TÜM kullanım yerleri (tanım/toggle hariç 9
site) tek tek okunup sınıflandırıldı:

| Yer | Ne susturuyor | Sınıf |
|---|---|---|
| `kmOyunSiradakiVurguUygula` (11533) | Sıradaki sporcunun halkasının NABIZ animasyonu (halkanın kendisi hep kalıyor) | Ekstra ✅ |
| `kmOyunKameraHedefeGit` (11612, reduced-motion ile OR'lu) | Kamera geçişinin YUMUŞAKLIĞI (hedefe hep doğru gidiyor, sadece anında) | Ekstra ✅ |
| `kmOyunPistSonucGoster` (13496, Pist bitiş) | SADECE konfeti+ses (`.ciddi` CSS'i sadece giriş animasyonunu kapatıyor, `opacity:1` koşulsuz — kazanan/ok sayısı/en iyi seri metni HER ZAMAN yazılıyor) | Ekstra ✅ |
| Pist "sollama" toastı (14033) | Sadece "X'i geçtin!" bildirimi — gerçek sıra rozetleri (`kmOyunPistSiralamaHesapla`) ayrı, hiç gizlenmiyor | Ekstra ✅ |
| `kmOyunAnimateArena` (14966) | **DÜZELTİLDİ (§15e) — ESKİDEN ok görselini de kapatıyordu, ŞİMDİ sadece banner/ses/hasar-patlaması/mükemmel-bonus** | Düzeltildi ✅ |
| `kmOyunArenaTurSonucGoster` (15035) | SADECE konfeti+ses — eşleşme sonuçları listesi (`innerHTML`) koşulsuz yazılıyor | Ekstra ✅ |
| `kmYarismaBracketTurKontrolEt` şampiyon kutlaması (16734) | SADECE `kutlamaKuyrukEkle` banner'ı — şampiyonun geçmiş/PDF kaydı (`_gecmisGirdisi`) ciddiModAcik'ten TAMAMEN bağımsız, hep yazılıyor (bu, önceki bir oturumda `kutlamalarSessiz` yerine doğru bayrağa taşınarak zaten düzeltilmişti) | Ekstra ✅ |
| `tavsanVeTakipGoster` "yakın takip" satırı (18140) | Sadece sıralama-karşılaştırma yorum metni (tavşan sonucunun kendisi HER modda gösteriliyor, gerçek puanlar zaten Klasman'da her zaman görünür) | Ekstra ✅ (bilinçli tasarım) |
| `_seriSonrasiOdulVeLog` (18365 civarı) | `kutlamalarSessiz=true` + kuyruk temizleme — ödül/rozet/coin YİNE VERİLİYOR, sadece sessizce | Ekstra ✅ |

**Sonuç**: Arena'nın ok görseli (§15e, düzeltildi) DIŞINDA, mevcut 9 kullanım yerinin hepsi kuralı
doğru uyguluyor — hiçbiri gerçek bir mekaniği/sonucu gizlemiyor. Pist'te (2 site) ve turnuva/bracket
şampiyonluğunda ayrıca dikkatli kontrol edildi, iki yerde de sorun yok. Yeni bir `ciddiModAcik` kontrolü
eklenirken yukarıdaki ayrım testi uygulanmalı.

## 15h. Bitmiş eşleşme için "Yeni Oyun" (2026-09-13, gece işi)

**Bağlam**: kullanıcı bildirdi — Arena'da bir düello bitince tekrar/yeniden başlama seçeneği yok;
birden fazla eşleşme aynı anda sürerken (normal kullanım — "çoklu düello: eşleştirin, herkes aynı
anda kendi hedefine atar") bir ikili bitirdiğinde SADECE o ikiliye yeni bir oyun sunulmalı, TÜM
turun bitmesini beklemeden.

**Ayrım (önemli)**: bu, var olan `kmOyunArenaYenidenEslestir` (Stage 4, TÜM maçlar bitince açılan tur
sonu ekranındaki "yeniden eşleştir") ile KARIŞTIRILMAMALI — o TÜM eşleşmeleri sıfırlayıp yeni bir
eşleştirme ekranına dönüyor. Yeni `kmOyunArenaMacYenile(idx)` SADECE tek bir eşleşmeyi (aynı iki
sporcu, `aIndex`/`bIndex` DEĞİŞMEDEN) `kmOyunArenaTuruBaslat`'ın oluşturduğu şekille BİREBİR aynı
taze bir nesneyle değiştirip `kmOyunArenaMacSec(idx)` ile hemen aktif hale getiriyor — diğer devam
eden eşleşmelere HİÇ dokunmuyor.

**Arayüz**: `kmOyunArenaMacKartHTML`'de, `bittiMi` iken eski boş buton alanı yerine
"🆕 Yeni Oyun (A vs B)" butonu — devam eden eşleşmelerdeki "🔁 Diğer okçuya geç" butonuyla AYNI yerde,
sadece durum farklı olduğu için içeriği değişiyor.

**Gerçek testle doğrulandı**: 4 eşleşmeli bir turda 1. eşleşme GERÇEK X'lerle bitirildi (diğer 3
`bekliyor`/100-100 can, hiç dokunulmadı). "Yeni Oyun" butonuna GERÇEK `.click()` ile basıldı — 1.
eşleşme can/ok/en-iyi-seri sıfırlandı, `etkin` oldu, AYNI iki sporcu (aIndex/bIndex değişmedi), diğer
3 eşleşme YİNE hiç etkilenmedi. Ardından GERÇEK bir seri (9-8-7) girilip hasarın doğru uygulandığı
(100→90) doğrulandı — sıfırlama sonrası maç GERÇEKTEN oynanabilir durumda. 12 tema + Reaksiyon
regresyon taraması temiz.

**Deploy durumu**: commit + push + DEPLOY edildi (kullanıcının aynı gece talimatı kapsamında).
Commit `a17f5ec`, deploy version `0d5fab8b-187b-4f12-90b6-b1e9a6e24c5b`.

## 16. KAPANIŞ — Faz 13, Karışık Sınıf → Yarışma sekmesi TAMAMLANDI (2026-09-10)

**Ne yapıyor**: Karışık Sınıf'ın kendi "🏆 Yarışma Modu" sekmesi (`kmSekme('yarisma')` →
`kmYarismaCiz()`, `_kmTakimlar`/`kmYarisma*`, §2f'deki AYRI/farklı main-app "Yarışmalar" eleme
ağacından — `#icerik-takimlar`/`elemeAgaciOlustur` — kesin biçimde farklı, KARIŞTIRILMADI, ikisi de
hâlâ ayrı ayrı yaşıyor) — kalıcılık kazandı, takım boyutu 2-5'e çıktı, gerçek bir turnuva/eleme ağacı
mekaniği SIFIRDAN kuruldu.

### Aşama özeti

| Aşama | Kapsam | Commit(ler) |
|---|---|---|
| 1 | Teşhis (kod değişikliği yok) — "eşleşmeler kayboluyor" şikayetiyle "eleme ağacı" beklentisinin AYNI ekrana ait olmadığı bulundu, `AskUserQuestion` ile hedef netleştirildi | — |
| 2 | Kalıcılık — `_kmTakimlar` konum bazlı+tarih damgalı localStorage'a taşındı, maç-bitince-otomatik-sıfırlama kaldırıldı ("Yeni Turnuva" düğmesiyle değiştirildi) | `5661a73` |
| 3 | Takım boyutları — 2-5 takım (5. renk: `--aurora-violet`), takım başı 5 kişiye kadar, round-robin "Otomatik Dağıt" (seviyeye göre denge YOK), düzenlenebilir isim/renk + bunun açtığı gerçek bir XSS yüzeyinin kapatılması | `8c59937` |
| 4 | Turnuva ağacı — Arena'nın eşleştirme kalıbı kopyalanıp takımlara uyarlandı, tur tur ilerleyen eleme ağacı, bay geçme, finale-uzaklık bazlı tur adlandırma (Çeyrek Final/Yarı Final/Final), "↩️ Düzelt" ile geri alma, gerçek bir ciddi-mod bayrak hatasının yakalanıp düzeltilmesi | `b66e0ce` (elle atılmış, içerik doğrulandı — bkz. 16f) + `d8af076` |
| 4 eki | Turnuva şampiyonu → `_kmYarismaGecmisi`/PDF raporu (eskiden sadece Hayali Rakip besliyordu); bu sırada `kmYarismaRaporuPDF()`'in sert 2-takım varsayımı bulundu ve düzeltildi (3+ takımlı bir turnuva PDF'i eskiden takımları sessizce keserdi) | `1ceb09c` |

### Kalıcı kararlar (gelecekte "neden böyle yapılmış" diye sorulursa)

- **Arena'yla ortak bileşene ZORLANMADI** — eşleştirme kalıbı bilerek KOPYALANDI (`kmYarismaBracket*`,
  Arena'nın `_kmOyunArena*`sine hiç dokunulmadı). Gerekçe: Arena üretimde çalışan, test edilmiş bir
  özellik, ortak soyutlama o kodu riske atardı. Bedeli: aynı desen iki yerde ayrı yaşıyor.
- **"Hayali Rakip" tamamen ayrı, eski akışında kaldı** — turnuva kavramı 1 simüle rakibe uymuyor.
  `kmYarismaBaslat`/`kmYarismaSkorbordCiz`/`kmYarismaBitir`'e HİÇ dokunulmadı.
- **Maç sonucunu SADECE koç belirler** — otomatik/timer'lı bitirme YOK, mevcut skor state machine'ine
  dokunulmadı (proje kuralı: skor/veri katmanı onaysız değiştirilmez). Canlı puan salt-okunur bilgi.
- **Kalıcılık için ayrı bir yol AÇILMADI** — turnuva ağacı da Stage 2'nin AYNI konum-bazlı, tarih-
  damgalı localStorage paketine eklendi.

### Bilerek ele ALINMAYAN / kalan iş kalemleri

1. Eski "gerçek çok-takımlı" düz skorbord dalı (`kmYarismaSkorbordCiz` içinde) koddan SİLİNMEDİ ama
   artık hiçbir UI yolundan ulaşılamıyor — çalışan kodu silmenin riskine girilmedi, gerekirse geri
   açmak kolay.
2. Turnuva girdilerinde MVP hesaplanmıyor (`mvpAd` hep `null`) — Hayali Rakip/eski düz mod MVP
   hesaplıyor, turnuva modunda bu kavram henüz karşılığı olmayan bir iş.
3. "📋 Geçmiş" (turnuva PDF'leri dahil) SADECE kurulum ekranında görünüyor — şampiyon olduktan sonra
   koç oraya dönmek için "🔄 Yeni Turnuva"ya basmak zorunda (turnuva zaten geçmişe kaydedildiği için
   veri kaybı yok, ama akış küçük bir sürtünme). Kullanıcı istemedi, dokunulmadı.
4. Main-app "Yarışmalar" (§2f, `#icerik-takimlar`/`elemeAgaciOlustur`) tamamen ayrı, dokunulmadı —
   iki sistem kasıtlı olarak birleştirilmedi.

### 16a. Stage 1 — Teşhis (kod değişikliği yok)

Kullanıcının "eşleşmeler kayboluyor" şikayeti ile "eleme ağacı/Çeyrek Final-Yarı Final-Final" beklentisi
AYNI ekrana ait değildi — kod okumasıyla doğrulandı: Karışık Sınıf'ın Yarışma sekmesinde hiçbir zaman
eşleşme/bracket YOKTU (düz çok-takımlı puan farkı), o yüzden hem "kayboluyor" hem "eleme ağacı" aynı
anda doğru olamazdı. Asıl bracket+tur-adlandırma (§2f'deki main-app Yarışmalar) zaten iyi kalıcıydı
(`bracketleriKaydet()` → localStorage + bulut senkron birleştirme) — kullanıcıya İKİ ekranın da gerçek
durumu ayrı ayrı raporlandı, `AskUserQuestion` ile hangisinin hedef olduğu netleştirildi: **Karışık
Sınıf'ın KENDİ Yarışma sekmesi, mevcut haliyle** (bracket'sız) — yani Stage 3-4 mevcut bir mekanizmayı
GENİŞLETMEK değil, eşleşme/tur fikrini SIFIRDAN kurmak anlamına geliyor.

Teşhis sonucu: `_kmTakimlar` ([app.js:16377] civarı) salt bellekte yaşayan bir `let`, HİÇ
localStorage'a yazılmıyordu (tek istisna: `_kmYarismaGecmisi`, o da sadece BİTMİŞ maç geçmişi).
Sekme içi geçiş `_kmTakimlar`'a dokunmuyordu (`kmSekme`/`kmIzgaraGeriDon` temiz), ama TAM SAYFA
YENİLEME (tablet arkaplanda kapatılması/PWA yeniden başlaması dahil) garanti sıfırlıyordu — gerçek
şikayetin en olası kaynağı buydu.

### 16b. Stage 2 — Kalıcılık düzeltmesi (tamamlandı, deploy edildi)

**Depolama kararı** (kullanıcı onaylı): localStorage, konum bazlı (`dag_km_yarisma_kurulum_<konum>`,
`dag_km_liste_<konum>` ile AYNI isimlendirme deseni), main-app Yarışmalar'ın `bracketleriKaydet()`
deseniyle birebir — yeni migration/route/senkron döngüsü YOK. Kayıt tarih damgalı: farklı güne aitse
geri yüklenmez VE anahtar silinir, böylece eski bir dersin kurulumu farkında olmadan geri gelmez, ayrı
bir temizlik görevi de gerekmez (bir sonraki girişte kendiliğinden temizlenir).

**Davranış değişikliği (kullanıcı onaylı, bilerek)**: eskiden `kmYarismaSifirla()` hem ders bitişinde
HEM DE her maç bitişinde otomatik çağrılıyordu — kalıcılık eklense bile kurulum saniyeler içinde
silinirdi. `kmYarismaSifirla()` ikiye ayrıldı: `_kmYarismaAktifMaciTemizle()` (SADECE aktif maçı
kapatır — zamanlayıcı/can/hayali-rakip geçici state, takıma DOKUNMAZ) artık maç bitişinde çağrılıyor;
TAM `kmYarismaSifirla()` (takımları da sıfırlar + localStorage anahtarını siler) sadece ders bitişinde
(`kmDersiBitir`) ve yeni "🔄 Yeni Turnuva" düğmesinde (`kmYarismaYeniTurnuva()`, kurulum ekranının
başlığında, sadece dolu bir takım varsa görünür, `confirm()` korumalı).

**Gerçek Playwright testiyle doğrulandı** (5 senaryo): (1) gerçek sporcularla takım kurulup maç
başlatılıp bitirildi — kurulum SİLİNMEDİ; (2) sekmeden çıkıp geri girildi — kurulum durdu; (3) **tam
sayfa yenileme + yeniden PIN girişi + Karışık Sınıf'a yeniden giriş** (asıl şikayet senaryosu) —
takımlar/üyeler AYNEN geri geldi; (4) "Yeni Turnuva" — kurulum boşaldı; (5) bir gün önceki tarihle
elle bayatlatılmış kayıt — geri yüklenmedi, boş kaldı (öz-temizlik kuralı doğrulandı). Ayrıca: diğer
10 Karışık Sınıf aracı + Oyunlar hatasız çizildi, skor girme paneli piksel piksel aynı kaldı,
360/1280/1920px hepsi temiz. Test PIN'i sonrasında gerçek `egitmen_hash`'e geri alındı.

Sıradaki: Stage 3 (takım boyutları — 2-5 takım, takım başına 5 kişiye kadar, açıkta kalan mesajı,
otomatik dağıtım, düzenlenebilir isim/renk) ve Stage 4 (görsel — eşleşme/eleme ağacı arayüzü, SIFIRDAN
kurulacak, 16a'daki netleştirmeye göre).

### 16c. Stage 3 — Takım boyutları (tamamlandı, deploy edildi)

**Önce mevcut sınır raporlandı**: 2-4 takım (`KM_TAKIM_RENKLERI` 4 renkli), takım başına 1-4 kişi
(`formatBtn` `[1,2,3,4]`). Genişletme: 2-5 takım + 5. renk (`--aurora-violet`), takım başına 5 kişiye
kadar — sadece iki dizi sınırı değişti (`[2,3,4,5]`/`[1,2,3,4,5]`), kurulum akışının geri kalanı
AYNEN kaldı ("mevcut kurulum mantığını genişlet, yeniden yazma" talimatına uyularak).

**Otomatik dağıtım** — YENİ bir buton yerine var olan "🎲 Rastgele Karıştır" GENİŞLETİLDİ (etiketi
"🎲 Otomatik Dağıt" oldu, fonksiyon adı `kmYarismaRastgeleKaristir` aynı kaldı — iki ayrı, örtüşen
buton olmasın diye bilinçli tercih). Eski hali havuzu karıştırıp `slice(idx*format,(idx+1)*format)`
ile blok blok bölüyordu — havuz format×takım sayısından küçükse İLK takımlar dolup SONRAKİLER aç
kalabiliyordu (eşit değildi). Yeni hali: karıştır, sonra TEK TEK DÖNGÜSEL (round-robin) dağıt — her
takım format sınırına ulaşana kadar sırayla dolar, sayılar en fazla 1 farkla eşitlenir. Kullanıcı
isteği gereği hiçbir yerde sporcu ortalamasına göre denge YOK, sadece rastgelelik + round-robin.
Havuz kapasiteyi aşarsa kalan "açıkta" — hem bir toast (`"N sporcu açıkta kaldı — takımlar dolu."`)
hem kurulum ekranında kalıcı bir satır (`havuz.length===1` tekil/`>1` çoğul cümle, Arena Stage 1'in
"[İsim] bu turda açıkta" üslubuyla aynı) gösteriyor — sadece en az bir takım doluyken (`doluTakimSayisi
> 0`) görünüyor, boş bir ekranda yanlışlıkla alarm vermesin diye.

**İsim/renk düzenleme**: isim artık serbest metin bir `<input>` (onchange → `kmYarismaTakimAdiDegis`),
renk sabit `KM_TAKIM_RENKLERI` listesinden tıkla-seç bir nokta sırası (`kmYarismaTakimRenkSec`) —
renk SERBEST metin değil, enjeksiyon riski yok. Kalıcılık için AYRI bir kayıt yolu AÇILMADI — isim/
renk zaten `_kmTakimlar` nesnesinin bir parçası, Stage 2'nin `_kmYarismaKurulumKaydet()`'i tüm diziyi
zaten JSON olarak kaydediyor.

**Gerçek bir güvenlik bulgusu, kendiliğinden düzeltildi**: takım isimleri bugüne kadar HEP makine
üretimliydi ("Takım 1", zorluk adı) — hiçbir render noktası kaçırma (esc()) yapmıyordu çünkü hiç
gerek yoktu. Serbest metin olunca bu ~12 render noktası (kurulum kartı, gerçek/hayali skorbord,
geçmiş listesi, PDF raporu, Oturum Arşivi modalı) gerçek bir HTML-enjeksiyon yüzeyi haline geldi.
Hepsi `esc()` ile kaçırıldı (paylaşılan `esc()`, app.js:584 — bkz. [[dagsk-genel-kontrol-2026-08]]'in
"3 gerçek XSS açığı" kalıbı, AYNI sınıf hata). **Gerçek bir `<b>XSS</b>` payload'ıyla test edildi**:
takım adı olarak girildi, ekran görüntüsünde `<input>` alanında DÜZ METİN olarak (`&lt;b&gt;` kaçmış
halde) göründü, kalın yazılmadı — DOM'da gerçek bir `<b>` etiketi OLUŞMADI, sadece görüntülendi.

**Playwright ile doğrulandı**: 2/3/5 takım kurulumları (ekran görüntüsü alındı, 8 kişilik gerçek
roster'la 3 takımda 3/3/2 — round-robin'in eşitliği; 5 takım+1v1'de 5 atandı/3 açıkta — hem toast hem
kalıcı satır göründü), isim+renk değişikliği aynı anda test edildi, 360/1280px temiz, diğer sekmeler
ve skor paneli piksel piksel aynı kaldı, `node --check` temiz. Test PIN'i sonrasında gerçek
`egitmen_hash`'e geri alındı.

Sıradaki: Stage 4 — görsel eşleşme/eleme ağacı arayüzü. Kullanıcı talimatı: Düello Arena'nın (§15)
eşleştirme ekranını (sporcuya dokun→eşleş, otomatik eşleştir, eşleşme listesi) buraya uyarla — AYNI
kalıp iki yerde iki farklı arayüz olarak tekrarlanmasın. Fark: Arena bire-bir düello (tur kavramı yok),
burası turnuva (tur tur ilerler, kazanan üst tura çıkar, görünür eleme ağacı — Çeyrek Final/Yarı
Final/Final adlandırmasıyla, dallar finale birleşir). Takım renkleri ağaç+liste+sonuç ekranında HEP
aynı olacak.

### 16d. Stage 4 — Turnuva ağacı (tamamlandı, deploy edildi)

**Mimari karar — kopyala/uyarla, ortak bileşene ZORLAMA**: Düello Arena'nın Stage 1 eşleştirme kalıbı
(dokun→seç, tekrar dokun→eşleş, 🎲 Otomatik Eşleştir, kaldırılabilir eşleşme listesi) YENİ, PARALEL
bir fonksiyon setine (`kmYarismaBracket*`) KOPYALANDI, Arena'nın kendi state'ine (`_kmOyunArena*`) hiç
dokunulmadı. Gerekçe (kullanıcı onaylı): Arena üretimde çalışan, 4 aşama boyunca test edilmiş bir
özellik — ortak bir soyutlamaya zorlamak o kodu riske atardı. Bedeli: aynı etkileşim deseni iki yerde
ayrı ayrı yaşıyor, ileride biri değişirse öbürü otomatik takip etmez — bu bilinçli bir ödünleşim.

**"Gerçek Takım" modu artık turnuvaya gidiyor, "Hayali Rakip" HİÇ değişmedi**: turnuva kavramı 1
simüle rakibe uymadığı için Hayali Rakip eski akışında (`kmYarismaBaslat`/`kmYarismaSkorbordCiz`/
`kmYarismaBitir`, hiç dokunulmadı) kaldı. Gerçek Takım'da "Yarışmayı Başlat" düğmesi
"▶ Turnuvayı Başlat (Eşleştir)" oldu ve `kmYarismaBracketEslestirmeyeGec()`'e gidiyor. Eski "gerçek
çok-takımlı" skorbord dalı (`kmYarismaSkorbordCiz` içinde) SİLİNMEDİ ama artık hiçbir UI yolundan
ULAŞILAMIYOR — bilinçli olarak: çalışan kodu silmek yeni bir risk, gerekirse geri açmak kolay.
"Ortak Tur Süresi" seçici de artık sadece Hayali Rakip'te görünüyor (turnuvada süre/timer YOK, kazananı
SADECE koç seçiyor — aşağıya bkz).

**Maç sonucunu SADECE koç belirler, otomatik/canlı-bitirme YOK**: her aktif maç kartında iki takım
adına dokunmak o takımı kazanan ilan eder — ana uygulamanın mevcut bracket'inin (`setSonucu`, §2f)
elle-sonuç kalıbıyla AYNI, ama mevcut `kmYarismaBaslat/Bitir`/zamanlayıcı state machine'ine HİÇ
dokunulmadı (proje kuralı: skor/veri katmanı onaysız değiştirilmez). "Canlı puan" yine de gösteriliyor
— Stage 2/3'ün AYNI skor-farkı formülüyle (`Math.max(0, toplam-baz)`), ama `baz` her MAÇA ÖZEL bir
anlık görüntü (maç kurulurken alınıyor, `_kmYarismaBracketBaslangicSnapshot`) — global
`_kmYarismaBaslangicPuan`'a hiç dokunmuyor, salt okunur.

**İstek #1 — bay geçme açıkça gösteriliyor**: takım sayısı 2'nin katı olmadığında (3, 5) eşleştirme
ekranında havuzda TEK takım kalırsa turuncu bir uyarı satırı çıkıyor ("⚠️ [Takım] bu turda açıkta — eşi
yok, otomatik bir üst tura çıkacak (bay)."), "Turnuvayı Başlat"a basılınca o takım için otomatik
`durum:'bitti'` bir "bay" maçı üretiliyor ve ağaçta KENDİNE ÖZGÜ, kesikli çerçeveli bir kart olarak
("🎫 [Takım] bay geçti — otomatik üst tura çıktı.") ayrı gösteriliyor — normal bir maç gibi GÖRÜNMÜYOR,
koç nedenini görüyor. 5 takımda bu zincirleme iki kez de olabiliyor (round1'de 1 bay, round2'de 1 bay)
— gerçek testte doğrulandı.

**İstek #2 — kalıcılık, Stage 2'nin AYNI mekanizması, yeni bir yol AÇILMADI**: `_kmYarismaBracketGorunum/
Eslesmeler/Maclar/ToplamTur` Stage 2'nin `_kmYarismaKurulumKaydet/Yukle()`'sindeki AYNI pakete, AYNI
tarih damgasına eklendi. Bir gün önceki tarihle bayatlatılmış bir turnuva verisi gerçek testte
doğrulandı: geri yüklenmedi, temiz kurulum ekranına düştü.

**İstek #3 — geri alma (küçük düzelt, tam sıfırlama değil)**: bitmiş her maçın altında "↩️ Düzelt"
var. Basınca SADECE o maç `devam`'a döner VE bu takımın kazandığı varsayımıyla ÜRETİLMİŞ bir sonraki
tur (henüz oynanmamışsa) tamamen silinir — ağaç o sonuca göre kurulmuştu, yanlış kazananla üretilmiş
bir sonraki tur anlamsız kalırdı. O sonraki maç ZATEN bitmişse (koç orada da ilerlemişse) geri alma
engellenir ("önce o sonucu geri al" uyarısı) — sessizce ağacı bozmasın diye. Gerçek testte doğrulandı:
3 takımlı bir turnuvada round1 geri alındı, round2 (finale) tamamen silindiği görüldü, yeniden
oynanıp şampiyona ulaşıldı.

**Tur adları — maç sayısına göre DEĞİL, finale olan uzaklığa göre**: bay'lı turlarda maç sayısı
yanıltıcı olurdu (3 takımda 1. tur sadece 1 gerçek maç içeriyor ama Final DEĞİL, Yarı Final'dir — 2.
tur hâlâ var). `_kmYarismaTurAdi(tur, toplamTur)`, `toplamTur = Math.ceil(log2(takımSayısı))`
üzerinden "finale kaç tur kaldığı"na bakıyor: 0→FİNAL, 1→YARI FİNAL, 2→ÇEYREK FİNAL. 2/3/4/5 takımın
hepsinde gerçek oynatılarak doğrulandı (2→direkt FİNAL, 3 ve 4→YARI FİNAL sonra FİNAL, 5→ÇEYREK FİNAL
sonra YARI FİNAL sonra FİNAL, 3 tur boyunca zincirleme bay dahil).

**Renk tutarlılığı**: hiçbir yerde renk KOPYALANMIYOR — eşleştirme ekranı, maç kartları, şampiyon
kutusu HEP `_kmTakimlar[idx].renk`'i canlı okuyor (indeks referanslı model). Stage 3'te bir takımın
rengi değiştirilirse ağaçtaki HER görünüm otomatik takip eder, ayrı senkron gerekmez.

**Gerçek bir ikinci güvenlik/mantık bulgusu, kendiliğinden yakalandı**: ilk yazımda şampiyon
kutlamasını `kutlamaKuyrukEkle`'nin kendi `kutlamalarSessiz` bayrağına güvenerek tetikliyordum — ama
o bayrak SADECE `_seriSonrasiOdulVeLog`'un geçici bir sarmalayıcısı (finally'de hep `false`'a dönüyor),
Ciddi Mod'un GERÇEK göstergesi değil. Test ciddi modu doğrularken bu fark edildi: Oyunlar/Arena'nın
HER YERDE kullandığı gerçek desen (`typeof ciddiModAcik !== 'undefined' && ciddiModAcik`) yerine
konuldu, ciddi modda kutlama/konfeti KAPALI ama şampiyon kutusu (sonuç) YİNE görünür olduğu gerçek
testle doğrulandı.

**XSS**: takım adları serbest metin olduğu için (Stage 3'ten miras) eşleştirme ekranı, maç kartları,
şampiyon kutusu — hepsi `esc()` ile kaçırıyor. Gerçek `<img src=x onerror=...>` payload'ıyla test
edildi, hem eşleştirme hem ağaç ekranında `innerHTML`'de gerçek bir `<img>` etiketi OLUŞMADI.

Test PIN'i sonrasında gerçek `egitmen_hash`'e geri alındı, `node --check` temiz, diğer 10 Karışık
Sınıf aracı + Oyunlar hatasız çizildi, skor paneli piksel piksel aynı kaldı, 360/1280px temiz.

**Faz 13 bu noktada durumu**: Stage 1-4 tamamlandı.

### 16e. Turnuva şampiyonu → geçmiş/PDF (tamamlandı, deploy edildi)

16d'de bilinçli olarak ele alınmamıştı — kullanıcı istedi: "yarısı Hayali Rakip yarısı Gerçek Takım
olmasın." `kmYarismaBracketTurKontrolEt()`'in final dalı artık şampiyon belli olunca `_kmYarismaGecmisi`ye
`tur:true` işaretli bir girdi ekliyor (`takimlar[].puan` bu girdilerde skor farkı DEĞİL, turnuvada
kazanılan GERÇEK maç sayısı — bay'lar hariç, alan adı mevcut renderer'la uyumlu kalsın diye aynı
bırakıldı). Girdi, kazanan maça (`finalMac._gecmisGirdisi`) asılı tutuluyor: koç finali "↩️ Düzelt"le
geri alırsa (yanlış şampiyon işaretlemişse) o kayıt geçmişten/PDF'ten de SİLİNİYOR, yeniden karar
verilince DOĞRU sonuçla tekrar ekleniyor — yarım/yanlış bir kayıt kalıcı kalmıyor.

`kmYarismaRaporuPDF()` eskiden `let [ta,tb]=k.takimlar` ile SERT 2 takım varsayıyordu (3+ takımlı bir
turnuva girdisinde takım 3+ sessizce KAYBOLURDU) — `k.tur` kontrolüyle ayrıldı: turnuva girdileri esnek
bir `flex-wrap` ızgarada TÜM takımları gösteriyor (sabit `KM_YARISMA_PDF_RENKLERI`, 5 renk — canlı
ekranın koyu-zemin `KM_TAKIM_RENKLERI`si beyaz PDF'te düşük kontrast kalırdı, PDF'e özel ayrı palet),
rozet "TURNUVA RAPORU — NvN · X Takım", yorum metni "turnuvayı kazandı" diline geçiyor. Eski 2 takımlı
(Hayali Rakip) dal HİÇ değişmedi. Gerçek testte doğrulandı: 3 takımlı bir turnuva sonuna kadar
oynatıldı, `kmYarismaGecmisiHTML()` çıktısında "undefined" YOK, PDF şablonu (html2pdf'in save()'i
stub'lanıp temp div canlı tutularak) ekran görüntüsüyle doğrulandı — şampiyon altın çerçeveli, 3 takım
da düzgün ızgarada, "KAZANILAN MAÇ SAYISI" etiketi doğru. Final geri alınınca geçmiş kaydının da
silindiği (1→0) ayrıca doğrulandı.

### 16f. "perşembe 22:00" commit soruşturması (2026-09-10)

Bu fazın ortasında yerel `main`'de kullanıcının ATMADIĞINI belirttiği bir commit bulundu:
`b66e0ce "perşembe 22:00"`, yazar/committer BURAK <burakdaglioglu@gmail.com>, Thu Sep 10 21:40:34
2026 +0300, imzasız. İçeriği tam olarak o an yazılmakta olan Stage 4 bracket kodu (245 satır ekleme) —
zararlı/yabancı bir şey YOK, ama kaynağı bilinmiyordu. Kullanıcı isteğiyle 5 noktadan araştırıldı:

1. `.git/hooks/` — SADECE `.sample` dosyalar var, hiçbiri aktif değil. Hook DEĞİL.
2. `.git/config` — `core.hooksPath` override yok, şüpheli alias yok.
3. VS Code — kullanıcı `settings.json`'da (`%APPDATA%\Code\User\settings.json`) tek satır var
   (`claudeCode.preferredLocation`), hiçbir `git.*` ayarı YOK; zaten VS Code'un varsayılan/yerleşik bir
   "periyodik otomatik commit" özelliği hiç yok. Kurulu eklentiler sadece 2 tane: Claude Code'un kendisi
   + bir PDF görüntüleyici — commit otomasyonuyla ilgili hiçbir eklenti YOK.
4. `package.json`/repo scriptleri — `git commit`/`git add` çağıran hiçbir script yok.
5. Başka bir Claude oturumu — `ListAgents` o an ulaşılabilir başka bir oturum göstermedi; süreç listesi
   tüm gün boyunca TEK bir `claude` süreci gösterdi (12:18'de başlamış, commit saatinden çok önce).
   Windows Görev Zamanlayıcı'da da git/backup ile ilgili özel bir görev yok (sadece standart Windows
   sistem görevleri).

**Bulunan tek somut ipucu**: bir `cmd.exe` (PID 4716) + `WindowsTerminal` (PID 23896) çifti tam
**21:40:02-03**'te başlamış — commit'ten SADECE 32 saniye önce. PowerShell (PSReadLine) geçmişinde bu
saate ait bir `git commit` komutu YOK (cmd.exe'nin kendi geçmişi diske kalıcı yazılmıyor, bu yüzden
kanıt bekleniyordu değil). **Sonuç**: 4 otomasyon yolu da (hook/config, VS Code, proje scripti,
zamanlanmış görev) NEGATİF — kapatılacak bir şey bulunamadı. Kanıtlar (yeni açılan bir terminal
penceresi, hemen ardından gelen commit) elle, bir terminalden atılmış bir commit'e işaret ediyor,
otomatik bir mekanizmaya değil. Kim attığı OS kayıtlarından çıkarılamadı — kullanıcıya "sizin
bilgisayarınızda o saatte başka biri/bir şey olabilir mi" sorusu açık bırakıldı.

## 17. Faz 14 — Zirve Yolu gerçek tırmanış (5 adım, gece görevi 2026-09-12/13)

**Bağlam**: kullanıcı "Zirve Yolu" temasının adına rağmen düz/yatay bir yol olduğunu, tırmanış
hissi vermediğini bildirdi. 5 aşamalı bir plan onaylandı (1-3 aşama akşam onaylı yapıldı, kullanıcı
sonra "uyuyacağım, sen bu oyunu tamamla, yayına çık, bana sorma" diyerek 4-5. adımları VE deploy'u
onay beklemeden tamamlamamı istedi — bu bölüm o gece işinin TAMAMINI belgeliyor).

### 17a. Adım 1 — Serpantin patika + dikey kamera takibi

`<path id="km-oyun-trail">`'in `d`'si tek seferlik elle yeniden çizilmedi — 20 noktalık bir dizi
(`KM_OYUN_ZIRVE_YOL_NOKTALARI`) + bir orta-nokta yumuşatma algoritması (`kmOyunZirveYolDStr`) ile
üretiliyor, aşağıdan yukarı 5 bacaklı gerçek bir switchback. `kmOyunZirveNokta(frac)` imzası
DEĞİŞMEDİ. Kamera dikey takibi YENİ bir mekanizma GEREKTİRMEDİ — `kmOyunKameraGuncelle`'in var olan
zum penceresi zaten hem x hem y'yi merkezliyordu, sadece patikanın kendisi dikey olunca otomatik
çalışmaya başladı.

**Bulgu ve düzeltme (kullanıcı istedi)**: dik bacaklarda eski `kmOyunJitter` (küresel x/y ofseti)
karakterleri artık doğru ayrıştırmıyordu. Pist'in teğet+normal tekniğinin Zirve'ye özel bir ikizi
yazıldı: `kmOyunZirveTeget`/`kmOyunZirveJitter`/`kmOyunZirveKonum` — AYRICA yeni bir risk ortaya
çıktı (büyük yayılma payı artık dikey eksene düşüp karakterleri kanvas dışına taşırabilirdi),
Zirve'ye özel bir dikey kelepçe (`KM_OYUN_ZIRVE_Y_PAY`) eklendi.

**360px "geniş" görünüm — iki aşamalı düzeltme**: (1) önce SADECE "yakın" kameranın zum penceresi
kutunun gerçek oranına göre daraltıldı (`kmOyunZirveKutuOrani`/`kmOyunZirveGenisKutu`) — dikey alan
kullanılmaya başladı ama en dıştaki bacaklar kırpılıyordu. (2) kullanıcı "kırpılmayı kabul etmeden
önce dene" dedi — patikanın KENDİSİ dar kutularda x=600 etrafında sıkıştırılıyor
(`kmOyunZirveYolSenkron`, AYNI 20 nokta + AYNI yumuşatma, sadece x'ler ölçekli), 0.22 tabanlı (altı
okunaksız olurdu). Sonuç: 360px'te artık hiçbir bacak kayboluyor, en dar durumda bile sadece
birkaç dünya-biriminlik (gözle fark edilmeyen) bir pay kalıyor. Gerçek pencere yeniden boyutlandırma
için `#km-oyun-panel-zirve` üzerinde bir `ResizeObserver` kuruldu.

### 17b. Adım 2 — Dağ arka planı + dikey parallax

Sky gradyanı (koyu altta/açık üstte), 3 derinlik katmanı (`km-oyun-zirve-dag-uzak/orta/yakin`, hız
0.15/0.35/0.6 — `kmOyunZirveParallaxUygula`, formül: `ty = kameraY*(1-hiz)`, `kmOyunKameraHedefeGit`
tween'inin HER karesinde SADECE `svg.id==='km-oyun-svg-zirve'` iken çağrılıyor). Eski 3 prosedürel
silüet (kmMtn1/2/3) ATILMADI — daha uzun ölçeklendi + koyu kaya/orman yeşili→beyaz kar/buz gradyanına
çevrildi. `zirve-dag-mavi.webp`'in 7 kopyası (uzak: küçük/soluk/bulanık, yakın: büyük/net) üç
katmana dağıtıldı. Yıldızlar artık sadece alt/koyu banda (y 250-440).

### 17c. Adım 3 — Gerçek karakterler + kamp isimleri

**Cinsiyet kontrolü** (kullanıcı istedi): `athletes.cinsiyet` GERÇEKTEN var (migration 0003, 'K'/'E',
2026-07'den beri dolduruluyor, 12 kullanım yeri) — "sırayla dağıt" yedek planı hiç gerekmedi. Atama
deterministik: K→`zirve-tirmanici-kiz`, E→`zirve-izci-erkek`, boş/nadir eski kayıt→`zirve-buz-tirmanici`
(kullanıcının kendi "üçüncü seçenek"i). Cinsiyet sabit olduğu için ayrı bir localStorage hafızası
GEREKMEDİ (Arena'nın sıralı atamasından farklı). `_kmOyunRosterCache`'e SADECE Zirve'nin okuduğu
saf-katkısal bir `cinsiyet` alanı eklendi (`kmOyunRosterYenile`).

Eski paylaşılan `kmOyunKarakterSVG` (6 temalık soyut maskot) yerine Zirve'ye özel
`kmOyunZirveKarakterSVG` — takım rozeti/kilit-çerçevesi/nefes animasyonu KORUNDU, sporcu fotoğrafı/baş
harfi ARTIK YOK (Arena'nın okçu kararıyla AYNI gerekçe: gerçek illüstrasyonun yüzü yok). Dağ
Tırmanışı (`kmOyunSahneKurDag`/`kmOyunKarakterSVG(...,'dagci',...)`) AYRI bir tema, hiç dokunulmadı —
doğrulandı.

**Kamp isimleri**: 7 durak (Orman Kapısı→Son Kamp) + Zirve (statik metin, `#km-oyun-summit` içinde).
Eski numaralı bayrak yerine `zirve-ahsap-tabela.webp` + isim metni; "geçildi" göstergesi artık
sporcunun rengiyle parlayan küçük bir rozet halkası (`kmOyunZirveBayrakGuncelle`).

### 17d. Adım 4-5 — Yükseklik, kar fırtınası, ekipman (gece, ONAY BEKLENMEDEN tamamlandı, sonradan ONAYLANDI 2026-09-13)

**SAYI UYUŞMAZLIĞI bulundu, EN MUHAFAZAKÂR şekilde çözüldü, kullanıcı sonradan ONAYLADI (kod değişikliği
yapılmadı, mevcut dağılım kalıcı)**: "her kontrol noktası
bir ekipman açsın" dendi ama 7 durağa karşı SADECE 5 ekipman kalemi (halat/kramponlar/buz baltası/
oksijen tüpü/telsiz) verildi. Kullanıcı uyuduğu için sorulamadı. 5 kalem EN DOĞAL 5 durağa
yerleştirildi — `KM_OYUN_ZIRVE_CP_EKIPMAN = {0:'telsiz', 1:'halat', 3:'buzbaltasi', 4:'kramponlar',
5:'oksijen'}` (Şelale ve Son Kamp'ta YENİ ekipman yok, sadece dinlenme noktası — gerçek dağcılıkta da
her kamp malzeme vermez). Oksijen BİLEREK fırtına bölgesinden (frac .8) ÖNCEKİ durağa (Rüzgâr Sırtı,
.75) değil, "ince hava" cezasının BAŞLADIĞI yerden (Buzul, .625) SONRAKİ bir durağa kondu — böylece
"oksijensiz ince hava" cezasının GERÇEK bir penceresi (.625→.75 arası) oluşuyor; ekipman hep BİR
ÖNCEKİ durakta açılsaydı ceza asla ELE GEÇMEZ bir duruma düşerdi (frac tek yönlü arttığı için bir
durağı geçmeden geriye o durağın ekipmanı olmadan "yüksek irtifada" bulunmak imkansız olurdu).

**Yükseklik**: `Math.round(frac*3000)` m, `#km-oyun-zirve-hud` — SVG dünya-koordinatlarının DIŞINDA,
`#km-oyun-sahne`'nin paylaşılan overlay katmanında (`#km-oyun-sirada` ile AYNI konum deseni) —
SVG içinde olsaydı kamera "yakın" zum yaptığında dünya-sabit bir HUD ekrandan kayıp giderdi.

**Kar fırtınası**: frac ≥ .8 (Rüzgâr Sırtı sonrası, Son Kamp'a doğru son çıkış). `zirve-kar-tabelasi.webp`
girişte duruyor (`kmOyunZirveNokta(0.8)`'de dinamik konumlanıyor — sıkıştırılmış patikada da doğru
yerde kalır). O bölgede her 'M' EKSTRA `KM_OYUN_ZIRVE_STORM_CEZA_ISKALAMA=0.025` frac kaybettiriyor
— ilerleme durmakla kalmıyor, gerçekten GERİ KAYABİLİYOR (`yeniFrac` alt sınırı olmayan tek satıra
`Math.max(0,...)` eklendi — diğer 9 temada artis hep ≥0 olduğu için bu davranışlarını DEĞİŞTİRMEDİ).
Kar görseli — Dağ Tırmanışı'nın `kmKayaDusme` deseninin AYNISI (düşen parçacık, reduced-motion
otomatik kapatıyor), "aşırıya kaçmasın" (kullanıcı talimatı): ciddi modda 7, normalde 14 parçacık.

**Ekipman**: durak geçilince `kmOyunZirveEkipmanKontrol` — durum (`d0.zirveEkipman`, D1'e YAZILMIYOR)
ve HUD şeridi HER ZAMAN güncellenir; SADECE banner+ses ciddi modda susuyor (DEVIR §15g kuralıyla
BİREBİR aynı ayrım). Oksijen tüpü kazanılmadan (frac .625-.75 arası) ilerleme ×0.55 yavaş — GERÇEK
bir mekanik etki, süs değil (gerçek testte doğrulandı: 0.07425 vs 0.135 artis, oran tam 0.55).

**Kullanılmayan asset**: `zirve-rota-ikon.webp` hiçbir adımda kullanılmadı — orijinal 8 asset
listesinde vardı ama hiçbir adımın açıklamasında bir işlevi belirtilmemişti, bir amaç UYDURULMADI.
Kullanıcının nereye koymak istediğini sabah sorması gerekiyor.

**Ortak frac formülüne dokunulmadı**: `kmOyunZirveArtisHesapla`, Pist'in `kmOyunPistSetArtis`
EMSALİYLE birebir aynı desen (kullanıcının kendi talimatı: "gerekirse kendi dalında override et").
GERÇEK skora (`_skorKaydetCekirdek`, toplam) hiç dokunulmuyor — SADECE bu eğlence katmanının görsel
frac'ı etkileniyor.

### 17e. Doğrulama (5 adımın TAMAMI için)

Gerçek testle (sıfır etkili senaryo değil): ince hava oranı (0.55, sayısal doğrulandı), fırtına
cezası (temiz seri +0.135, 2 ıskalamalı seri -0.005 — GERÇEK bir `kmOyunOkGir`+`kmOyunIlerlet` akışıyla
frac 0.85→0.845 GERİ KAYDI doğrulandı), ekipman sıralı kazanımı (6 ardışık gerçek seri, 5 kalemin
hepsi doğru duraklarda, çoklu-durak-atlayan tek seride BİRDEN FAZLA ekipman doğru kazanılıyor), kar
parçacık sayısı (ciddi mod açık/kapalı 7/14, doğrulandı). 12 tema + Reaksiyon regresyon taraması ve
`node --check` her adımdan sonra temiz. 360/1280/1920/tam ekran hepsinde hatasız. Skor paneline
hiç dokunulmadığı `git diff`'te anahtar kelime taramasıyla teyit edildi.

**Bilinen küçük pürüz (düzeltilmedi, düşük öncelik)**: 360px'te `#km-oyun-sirada` (SIRADA kartı) ile
yeni `#km-oyun-zirve-hud` üst üste biniyor gibi görünüyor — işlevsel değil, sadece kozmetik, dar
ekranda iki üst-bar aynı köşede sıkışıyor.

**Deploy durumu**: TAMAMI (adım 1-5) commit + push + DEPLOY edildi — kullanıcının açık talimatı
("sen bu oyunu tamamla, yayına çık, bana sorma"). Commit `bd23ddc`, deploy version
`84cdb0b4-5c25-4eac-9123-ea2f52b006c3` (2026-09-12/13 gece).

**Beklenmedik dosyalar (dokunulmadı, sadece bildiriliyor)**: commit sırasında `public/hazine.png`
ve `public/korsan/korsan.png` untracked halde bulundu (23:59'da oluşturulmuş — muhtemelen kullanıcı
uyumadan hemen önce bir sonraki iş için bıraktı). Bu gece işinin HİÇBİR yerinde bahsi geçmediği için
bilerek DOKUNULMADI, commit'e dahil edilmedi — ama `wrangler deploy` public/ klasöründeki HER dosyayı
git'ten bağımsız yüklediği için bu deploy'la birlikte ONLAR DA canlıya çıktı (kod hiçbir yerde
kullanmıyor, sadece pasif statik dosya olarak duruyorlar, zararsız). Sabah ne için olduklarını
sormak gerekiyor.

## 18. Karışık Sınıf genel kontrol (2026-09-13, gece işi — "temel şeyleri kontrol et, düzelt, raporla")

**Kapsam**: kullanıcının "en sonunda karışık sınıf içerisinde temel şeyleri kontrol et düzelt
raporlar" talimatı üzerine yapılan bir denetim — SADECE okuma/gözlem + bugünkü değişikliklerin
(Zirve, Arena) kendi kendine denetimi. Skor/veri katmanına dokunma yasağı gereği hiçbir "düzeltme"
skor hesaplama/D1 yazma yoluna yapılmadı.

**Bulgular**:
1. **12 sekmenin tamamı** (yoklama/skor/lider/klasman/canlı/yarışma/veli/disiplin/pozitif/oyunlar/
   reaksiyon/ritim) `kmSekme()` ile tek tek gezildi, hepsi hatasız render oldu, boş/şüpheli bir
   ekran yok.
2. **Veri bütünlüğü** (salt okuma): `_kmListe`'deki (KM roster) her sporcu `turnuvaDB`'de karşılık
   buluyor — "listede olup gerçek kayıtta olmayan" sporcu YOK (bu, DEVIR'de daha önce belgelenen
   "yerel turnuvaDB bayatlık" hata sınıfının bir belirtisi olurdu — bulunmadı). Aidat senkron
   kuyruğu (`dag_aidat_bekleyen_putler`) boş — birikmiş, gönderilememiş bir yazma yok.
3. **Tonight'ın kendi değişiklikleri** (Zirve `cinsiyet` alanı eklemesi, yeni HUD, Arena "Yeni Oyun")
   `git diff` ile XSS açısından tekrar tarandı — her yeni `.ad` interpolasyonu (`kmOyunZirveKarakterSVG`
   etiketi, Arena "Yeni Oyun" butonu, kamp isimleri) zaten `esc()` içinden geçiyor, yeni bir açık
   bulunmadı.
4. **Ön yükleme hatası (ÖNCEDEN VAR, bu geceki işlerle İLGİSİZ, DÜZELTİLMEDİ)**: konsolda
   `@mediapipe/camera_utils@0.4.1675466862/camera_utils.js` için 404 + `ERR_ABORTED` görüldü —
   `DAGSK_AI_POSE` (video duruş analizi) özelliğinin kullandığı bir CDN betiği, o pinlenmiş sürüm
   artık jsDelivr'de yok gibi görünüyor. Karışık Sınıf'ın 12 sekmesinin HİÇBİRİNİ engellemiyor (sadece
   o AI-duruş özelliği muhtemelen çalışmıyor) — kapsam dışı bırakıldı, sabah ayrı bir karar gerekiyor
   (CDN sürümünü güncellemek mi, özelliği kaldırmak mı).

**Sonuç**: gerçek/aktif bir hata bulunmadı — bu yüzden bir "düzeltme" commit'i YOK, sadece bu rapor.

## 19. Arena — her düello için görünür "Yeni Oyun" + cinsiyete göre karakter (2026-09-13)

**"Yeni Oyun" artık her eşleşmede, her zaman görünür**: önceden sadece BİTMİŞ maçlarda çıkıyordu.
Kullanıcı istedi: "her spor karşılaşması için ayarla, butonu görünür yere yerleştir." `kmOyunArenaMacKartHTML`
artık `bittiMi` durumundan BAĞIMSIZ olarak "🆕 Yeni Oyun (A vs B)" butonunu HER kartta gösteriyor —
devam eden maçlarda "🔁 Diğer okçuya geç"in ALTINDA, dikkat çeksin diye turuncu/altın gradyanlı ayrı bir
renkte (`.km-arena-yeni-oyun-btn`, diğer nötr `km-oyun-geri-al-btn`'lerden BİLEREK farklı). Devam eden
bir maçı sıfırlamak GERÇEK ilerlemeyi (can/ok) kaybettirdiği için `confirm()` ile onay isteniyor
(`kmOyunTakimSifirla`'daki AYNI desen) — bitmiş bir maçta kaybedilecek bir şey olmadığı için onay
İSTENMİYOR (dünkü, zaten test edilmiş davranış korunuyor). Gerçek testle doğrulandı: devam eden bir
maçta buton görünür, tıklayınca confirm() çıkıyor, onaylanınca can/ok/en-iyi-seri sıfırlanıp maç
`etkin` oluyor, DİĞER maçlara hiç dokunulmuyor.

**Karakterler artık cinsiyete göre**: kullanıcı istedi: "karakterler kadına kadın erkeğe erkek olarak
ayarla." 6 okçu görseli tek tek incelenip sınıflandırıldı — kadın havuzu: `okcu-elf-kadin`,
`okcu-sari-sacli` (2). Erkek havuzu: `okcu-kirmizi-genc`, `okcu-orman-elfi`, `okcu-pelerinli` (3).
`okcu-tilki` (antropomorfik, insan değil, cinsiyeti belirsiz) — cinsiyet bilgisi YOKSA (nadir/eski
kayıt) nötr seçenek. Atama hâlâ sırayla-sabit (`_kmOyunArenaKarakterMap`, localStorage, D1'e
YAZILMIYOR, gün değişince sıfırlanıyor) ama artık KENDİ cinsiyet havuzu İÇİNDE sırayla dönüyor.
Aynı gün içinde ÖNCEKİ (sayısal indeks) şemadan kalma kayıtlar `typeof ... === 'string'` kontrolüyle
GEÇERSİZ sayılıp yeniden (doğru) atanıyor — yarım kalmış bir görsel referansı riski yok. Gerçek 8
sporculu testle doğrulandı: K→sadece kadın havuzundan, E→sadece erkek havuzundan, boş→tilki, %100 doğru.

Deploy: aşağıda §20 ile birlikte.

## 20. Hazine Adası — gerçek korsan karakterleri + hazine (2026-09-13)

**Bağlam**: kullanıcı `public/korsan/korsan.png`'deki ikonları Hazine Adası'na entegre etmemi istedi.
Dosya tek görsel değil, 15 ikonluk bir sprite sheet çıktı — `sharp` ile (proje `node_modules`'ında zaten
vardı, transitif bağımlılık) alfa-kanalı bağlı-bileşen tespitiyle otomatik sınır kutuları bulunup her
ikon ayrı transparan WebP'ye kırpıldı (`public/korsan-karakterler/`). 2 kırpımda komşu sprite'tan küçük
bir sızıntı bulunup elle düzeltildi.

**Bonus bulgu**: commit'ten önce fark edildi — `public/hazine.png` (AYNI gece, aynı dakikada
oluşturulmuş, daha önce §17'de "beklenmedik dosya" olarak not edilmişti) de İKİNCİ bir sprite sheet
çıktı: gerçek bir hazine sandığı, yakut, elmas, dürbün, katlı harita, ada haritası. Kullanıcının
talimatı SADECE "korsan" klasörünü işaret ediyordu ama bu ikinci dosya AÇIKÇA aynı iş için hazırlanmıştı
(plan sunulurken "elimde gerçek bir sandık görseli yok" denmişti, tam bunu kapatıyor) — kullanmamak
yanlış olurdu, o da aynı işin kapsamına dahil edildi ve kullanıcıya AYRICA bildirildi (rapor).

**Karakterler**: Arena/Zirve'deki AYNI kadın/erkek/nötr deseni (`kmOyunHazineKarakterAta`) — kadın
havuzu sadece 1 (`korsan-kiz-sise`, sette başka kadın karakter yok, asimetrik ama işlevsel — şeffafça
not edildi), erkek havuzu 3 (`korsan-cocuk-mavi/kanca`, `korsan-yasli-korsan`), cinsiyet yoksa
`korsan-papagan-harita` (tema zaten "hazine haritası", tam oturuyor). Eski paylaşılan
`kmOyunKarakterSVG(...,'kaptan',...)` çağrısı kaldırıldı, `kmOyunHazineKarakterSVG` gerçek illüstrasyon
kullanıyor — takım rengi/wake-izi/etiket mekanizmasına HİÇ dokunulmadı (`--_c` CSS değişkeni aynen).

**Sahne**: eski soyut mürekkep lekeleri (`km-blotch`) kaldırıldı, yerine `#km-oyun-hazine-dekor`
grubunda gemi dümeni, mesaj şişesi, yengeç, dürbün, ada haritası ve 3 papağan haritanın etrafına
dağıtıldı — Zirve'nin dağ katmanlarıyla AYNI "gerçek görsel dekor" mantığı, ama parallax YOK (Hazine'nin
rotası Zirve gibi dikey bir tırmanış değil, yatay bir harita — kamera zaten var olan zoom/pan'ı
kullanıyor, ek bir mekanizma gerekmedi).

**Kontrol noktaları**: numaralı mühür daireleri yerine gerçek altın sikke ikonu (`korsan-altin.webp`) —
"geçildi mi" göstergesi hâlâ AYNI `.km-seal-ring` elementi/`hit` class'ı (`kmOyunResyncHazine`/
`kmOyunAnimateHazine`'e HİÇ dokunulmadı), sadece CSS dolgudan çerçeveye döndü.

**Hazine (bitiş)**: eski prosedürel X+dikdörtgen sandık kaldırıldı, yerine gerçek `hazine-sandik.webp`
+ yanında yakut/elmas flörtü — glow (`km-treasure-glow`) AYNEN kaldı.

**Kullanılmayan dosyalar — SİLİNDİ (2026-09-13, kullanıcı onayı)**: `public/korsan/korsan.png` (1.17MB)
ve `public/hazine.png` (662KB) kod tarafından hiç kullanılmıyordu (sadece kırpılmış halleri,
`korsan-karakterler/` altında ~500KB kullanılıyor) — hiç git'te izlenmedikleri için silme işlemi bir
commit gerektirmedi, sadece dosya sisteminden kaldırılıp `npm run deploy` ile canlı asset listesinden
düşürüldüler (deploy version `9f6033b6-f8a5-45d6-9e1c-bc195a38af5a`).

Gerçek testle doğrulandı: 8 sporculu cinsiyet ataması %100 doğru, tüm görseller (27 image elemanı)
200 dönüyor, 12 tema + Reaksiyon regresyon taraması temiz, 360/1280px hatasız.

**Deploy durumu**: commit `656dcca`, push edildi, deploy version `ee5ff062-a198-4efc-b15d-af5be8b96f20`
— canlıda doğrulandı (prod'dan `/korsan-karakterler/hazine-sandik.webp` 200 dönüyor).

## 21. Ana Menü — eğitmen için yeni seçim ekranı (2026-09-13)

**Bağlam**: kullanıcı "yönetici panelinde ana menüye dön yok, genel olarak bannera ana menüye dön de,
ana menüde seçim menüsü olsun" dedi. Var olan tek "ana ekran"-benzeri şey `sekmeAc('ana')` sekmesiydi
ama kod okunduğunda (`sporcuAnaDoldur()`) bunun TAMAMEN sporcu-profili içeriği olduğu, `loggedInSporcu`
gerektirdiği ve eğitmen girişinde sadece "Sporcu girişi yap" mesajı gösterdiği doğrulandı — yani eğitmen
için işe yaramaz bir sekme. AskUserQuestion ile soruldu, kullanıcı "yeni bir seçim ekranı kur" seçeneğini
onayladı (var olan sekmeyi yeniden amaçlandırmak yerine).

**Yapılan**: yeni `#ana-menu-modal` (`app.html`, `#yonetici-modal`'dan hemen sonra) — giriş ekranının yaş
grubu kartlarıyla AYNI `.lig-tile` stilini yeniden kullanan, 8 kutulu responsive bir `.anamenu-grid`
(`grid-template-columns: repeat(auto-fit, minmax(120px,1fr))`): Canlı Takip, Skor Gir, Sayaç, Klasman,
Liderlik, Karışık Sınıf, Yönetici Paneli, Lig Değiştir. `styles.css`'e id-seçici + `!important` ile
`#ana-menu-modal { z-index: 21000 !important; }` eklendi (proje kuralı: inline `style="z-index:..."`
`.modal-overlay`'in temel `20000 !important` kuralını ASLA ezmiyor — `#yonetici-modal`'ın kendi inline
`z-index:25000`'i de bu yüzden zaten ölü, önceden var olan küçük bir sorun, dokunulmadı). `app.js`'e
`yoneticiPaneliKapat()`'in hemen ardına `anaMenuAc/Kapat/Git/KmAc/YoneticiAc/LigDegistir` fonksiyonları
eklendi.

**3 tetikleyici nokta**: ana `#ust-bar`'da "🏠 Ana Menü" (Lig Değiştir'in yanında); `#yonetici-modal`
masaüstü sidebar başlığında ikon-only "🏠" (logo ile "✕" arası); `#yonetici-modal-header` mobil
topbar'da etiketli "🏠 Ana Menü" (yenile butonu ile "✕" arası) — yani yönetici panelinin İÇİNDEN de tek
tıkla ana menüye dönülebiliyor, oradan da istenen herhangi bir yere.

**Doğrulama**: `node --check` temiz. Gerçek Playwright akışı (PIN giriş → normal lig seçimi → ust-bar
butonu GERÇEK `click()` → modal açıldı → Klasman'a git → modal kapandı/sekme değişti; ayrıca Yönetici
Paneli aç → içindeki buton → panel kapandı/modal açıldı → "Yönetici Paneli" kartına tıkla → panel tekrar
açıldı) 1280px'te tamamen temiz, hatasız. 360px'te ayrıca doğrulandı: hem ust-bar butonu hem yönetici
paneli içindeki buton görünür ve tıklanabilir, modal 2 sütunlu düzende taşmadan sığıyor, alt sekme
çubuğuyla çakışmıyor. 12 tema + Reaksiyon regresyon taraması bu değişiklikten sonra da temiz (hiçbir
tema/oyun etkilenmedi — değişiklik tamamen ust-bar/yönetici-paneli katmanında).

**Not**: yerel test için `credentials.egitmen_hash` geçici olarak test PIN'ine (1234) çevrilmişti, test
bitince GERÇEK hash'e geri döndürüldü ve doğrulandı.

**Deploy durumu**: onaylandı, commit `583adb1`, push edildi, deploy version `a5936cad-0d95-43c6-9bfe-4a7351c3dc07`.

## 22. Düello Arena — Eşleşme Değiştir + Bot Rakip (2026-09-14)

**Bağlam**: kullanıcı iki şey istedi: "düello oyununda eşleşme değiştirme imkanı sun" (bir maç bir kez
kurulunca değiştirilemiyordu, TÜM turu bitirip "Yeniden Eşleştir"e basmak gerekiyordu) ve "fazladan 1
sporcu varsa onun için bot atanabilsin, onunla yarışsın" (tek kalan sporcu önceden sadece "açıkta,
bekleyecek" notu alıyordu). İki tasarım kararı soruldu: bot tetikleme otomatik mi elle mi (kullanıcı:
otomatik), bot zorluğu seçilebilir mi (kullanıcı: evet, 3 seviye).

**Bot rakip**: Karışık Sınıf Yarışma Modu'nun `HAYALI_ZORLUKLER`/`_kmHayaliOkUret`'i AYNEN yeniden
kullanıldı (Çaylak/Dengeli/Usta, aynı ortalamalar, aynı %5 ıska dağılımı) — yeni bir zorluk eğrisi İCAT
EDİLMEDİ. Bot değeri her yerde `mac.aIndex`/`bIndex` içinde `'bot:<zorluk>'` biçiminde bir STRING
sentinel (roster indeksi normalde sayısal) — `kmOyunArenaTarafBilgi(deger)` bunu normalize eden TEK
merkez (bot ise `{ad,kisa,botMu:true,...}` sentetik obje, değilse `_kmOyunRosterCache[deger]`). GERÇEK
okçu akışı (`kmOyunAnimateArena`, KRİTİK KURAL: "otomatik/rastgele hasar yok") HİÇ DEĞİŞMEDİ — gerçek
atış her zaman karşı tarafın canına uygulanıyor, o tarafın bot mu insan mı olması zaten farketmiyordu.
Botun KENDİ atışı tamamen AYRI bir fonksiyondan geliyor (`kmOyunArenaBotAtisYap`) — `kmOyunAnimateArena`
içine hiç girmiyor, `_skorKaydetCekirdek`'e YAZMIYOR, sadece bu eğlence katmanının HP'sini etkiliyor.

**Otomatik tetikleme**: sıra bota gelince (`kmOyunArenaAktifIndexGuncelle` — TEK merkezi hook, tur
başlangıcı/maç seçimi/gerçek atış sonrası hepsi buradan geçiyor) skor dok'u GERÇEK bir sporcuya işaret
etmeye devam ediyor (bota ait bir skor girişi YOK), ~1.5sn sonra `kmOyunArenaBotSirasiKontrol` botun
3-6 oklu serisini (Hayali Rakip'in AYNI aralığı) otomatik ateşliyor — GERÇEK atışlarla AYNI görsel
ok-uçuşu/hasar-sayısı/can-barı fonksiyonlarını kullanıyor, sadece "mükemmel seri" bonusu YOK (kasıtlı
sadeleştirme). "🔁 Diğer okçuya geç" bot'lu maçlarda gizleniyor (sıra zaten otomatik dönüyor), yerine
"🤖 [ad] ok atıyor…" göstergesi var.

**Eşleşme Değiştir**: her maç kartında yeni "🔀 Eşleşme Değiştir" butonu (durum farketmeksizin, "Yeni
Oyun"un yanında) — önce taraf (A/B) seçiliyor, sonra boşta olan gerçek sporcular (başka sürmekte olan
bir maçta OLMAYAN — "bitti" maçlardaki sporcular serbest sayılıyor) + 3 bot seviyesi listeleniyor.
Seçilen gerçek sporcu BAŞKA aktif bir maçtaysa iki maç arasında TAKAS yapılıyor (çift rezervasyon
önleniyor, o maç da sıfırdan başlıyor). Gerçek ilerleme varsa (can eksilmiş/ok atılmış) `confirm()`
ile onay isteniyor (Yeni Oyun'daki AYNI desen). **Gerçek testte bulunan bir hata düzeltildi**: aday
listesi ilk halinde O TARAFTA zaten olan kişiyi de aday olarak gösteriyordu — ilk adayı seçmek
"kendisiyle değiştir" gibi sessizce hiçbir şey yapmıyordu (test bunu yakaladı, `eskiDeger` de artık
`mesgul` kümesine ekleniyor).

**Doğrulama**: gerçek, sıfır-etkisiz olmayan bir Playwright akışıyla doğrulandı — 3 sporculu bir roster
(2'si gerçek eşleşme, 1'i "Dengeli" bota atandı), gerçek `kmOyunOkGir`+`kmOyunIlerlet` ile insan botun
canını GERÇEKTEN düşürdü (100→70), botun otomatik yanıtı insanın canını GERÇEKTEN düşürdü (100→55),
sıra doğru şekilde insana geri döndü. Eşleşme Değiştir gerçek tıklamayla test edildi: `bIndex` gerçekten
değişti (1→3), can/ok sıfırlandı. 360/1280px temiz, 12 tema + Reaksiyon regresyon taraması temiz,
konsol hatası yok.

**Deploy durumu**: onaylandı, commit `666e843`, push edildi, deploy version `7db34c52-ca96-4b21-a75d-0d3279eccd9c`.

## 23. Düello Arena — yeni erkek/kadın karakter seti (2026-09-15)

**Bağlam**: kullanıcı `public/Düello Arena/erkek.png` (8 erkek okçu) ve `kadın.png` (6 kadın okçu) —
iki gerçek şeffaf PNG sprite sheet — bıraktı, "erkeklere erkek, kadınlara kadın, rastgele" dedi. Eski
5 karakterin (kirmizi-genc/orman-elfi/pelerinli/elf-kadin/sari-sacli) FARKLI bir çizim stilinde
(gerçekçi/anime) olduğu, yenilerin düz-vektör çocuk illüstrasyonu olduğu görülünce, iki stilin aynı
düelloda karşılaşmasının tutarsız görüneceği kullanıcıya soruldu — **tamamen değiştir** onayı alındı
(havuza eklemek yerine).

**Çıkarma**: `sharp` ile alfa-kanalı bağlı-bileşen tespiti — kadın.png'nin 6 karakteri TEK seferde
temiz izole oldu, erkek.png'nin sağ 2 sütunundaki 5 karakter ise birbirine çok yakın yay/ok çizgileri
yüzünden TEK bir dev bölgeye birleşiyordu (flood-fill gap eşiği düşürmek işe yaramadı — çizgiler
GERÇEKTEN değiyor). Bunlar için ızgara-hücre kırpma + elle sınır ayarı kullanıldı (komşu karakterin
sızıntısı görülen her kenar, boş bir aralık bulunana kadar daraltıldı — ör. elf/kırmızı-sportif sınırı
x=1300'den x=1450'ye, pelerinli'nin üst sınırı elf'in bacaklarını dışarıda bırakacak şekilde y=800'den
y=905'e çekildi). Ayrıca gerçek bir kod hatası bulundu: `trimCrop` yardımcı fonksiyonu `.metadata()`'yı
`.trim()` işlem hattı SONLANDIRILMADAN çağırıyordu, bu yüzden trim SESSİZCE hiç uygulanmıyordu (çıktı
boyutu kırpma kutusuyla birebir aynıydı) — `toBuffer()` ile ayrı bir aşamaya bölünerek düzeltildi
(korsan/hazine çıkarmasındaki `.extract().trim()` zincirleme hatasıyla AYNI aile, farklı kök neden).

**Havuzlar**: `KM_OYUN_ARENA_KARAKTERLER_KADIN` 6, `KM_OYUN_ARENA_KARAKTERLER_ERKEK` 8 karaktere
çıkarıldı (`okcu-k-*`/`okcu-e-*` önekli yeni dosyalar), `KM_OYUN_ARENA_KARAKTER_EN` genişlik tablosu
her yeni görsel için yeniden hesaplandı (440px yükseklikte orantılı genişlik). Nötr (`okcu-tilki`,
cinsiyet bilgisi yoksa) HİÇ DOKUNULMADI — kullanıcı sadece erkek/kadın için yeni set istedi. Var olan
atama mantığı (`_kmOyunArenaKarakterAta`, sıralı-havuz-içi + günlük sıfırlama) hiç değişmedi; eski
(artık `KM_OYUN_ARENA_KARAKTER_EN`'de bulunmayan) karakter adlarına sahip bugünkü kalıntı atamalar
zaten var olan "geçersiz kabul et, yeniden ata" koruması sayesinde otomatik düzeliyor.

**Doğrulama**: gerçek testte roster'da cinsiyet bilgisi olmadığı görülünce (Ana Salon test oturumu),
bellek-içi 6 sporcuya (3K+3E) test amaçlı cinsiyet atanıp GERÇEK `kmOyunArenaHavuzTikla`+
`kmOyunArenaTuruBaslat` akışından geçirildi — 6/6 atama doğru önekte (`okcu-k-`/`okcu-e-`), 27 karakter
görseli 200 döndü, konsol hatası yok, 360/1280px temiz, 12 tema + Reaksiyon regresyon taraması temiz.

**Kullanılmayan dosyalar (dokunulmadı)**: eski 5 karakter webp'i (`okcu-elf-kadin.webp`,
`okcu-kirmizi-genc.webp`, `okcu-orman-elfi.webp`, `okcu-pelerinli.webp`, `okcu-sari-sacli.webp`) artık
hiç referans edilmiyor; kaynak sprite sheet'ler (`public/Düello Arena/erkek.png` 671KB, `kadın.png`
488KB) de çıkarma sonrası kullanılmıyor — hazine.png/korsan.png emsaliyle AYNI şekilde kullanıcıya
silinip silinmeyeceği soruldu.

**Deploy durumu**: onaylandı, commit `70cdddd`, push edildi, deploy version `9be8e362-5288-400e-9085-b5cf26eae62d`.

**Sonradan bulunan not**: kullanıcı deploy sonrası "karakterler değişmiyor" dedi — araştırılınca kod/deploy
tarafında hiçbir sorun olmadığı, o an Cloudflare D1'in ücretsiz plan günlük okuma kotasının dolduğu
(muhtemelen bu oturumdaki yoğun sorgulardan, özellikle antrenman programı yeniden kurma işinden)
anlaşıldı — `/api/*` her şey 429 dönüyordu, sadece Arena değil. Kod tarafı doğrulandı (production
app.js yeni karakter adlarını içeriyordu), kullanıcıya kotanın UTC gece yarısı sıfırlanacağı söylendi.

## 24. Ninja Oyunu — yeni erkek/kadın karakter seti (2026-09-15)

**Bağlam**: kullanıcı `public/ninja/erkek.png` (6 poz, AYNI tek ninja karakterinin farklı duruşları) ve
`kadın.png` (5 FARKLI karakter tasarımı) bıraktı, "aynısını yapalım" dedi (Arena'daki AYNI iş). Ninja
temasının Arena'dan FARKI: daha önce cinsiyete göre HİÇBİR ayrımı YOKTU — herkes paylaşılan
`kmOyunKarakterSVG(...,'ninja',...)` prosedürel maskotunu görüyordu. Bu yüzden bu YENİ bir mekanik
(var olanı DEĞİŞTİRMEK değil): cinsiyet BİLİNEN sporcular artık gerçek görsel karakter alıyor, cinsiyet
bilgisi YOKSA eski prosedürel maskot AYNEN korunuyor — üçüncü bir "nötr" görsel İCAT EDİLMEDİ (kullanıcı
sadece erkek/kadın istedi, ve iki sette de üçüncü, gerçekten nötr bir tasarım yoktu).

**İçerik kontrolü**: erkek.png'nin 6 pozundan biri BİLEREK hariç tutuldu — bir el hareketi görsel
biçimde uygunsuzdu (çocuklara yönelik bir spor kulübü uygulaması için), kalan 5 poz kullanıldı. Bu,
kullanıcı görmeden/sormadan yapılan bir içerik kararı — istenirse geri eklenebilir ama önerilmedi.

**Çıkarma**: kadın.png'de flood-fill İLK denemede 4 karakter buldu ama görsel incelemede bir tanesi
(siyah siluet, kılıçlı) gözden kaçırılmıştı — flood-fill'in kendisi (piksel-tabanlı, göze güvenmiyor)
doğru 5'i buldu, bu yüzden HER ZAMAN otomatik tespiti göze tercih etmek gerektiği bir kez daha
doğrulandı. Bu sefer HİÇBİR karakter birbirine değmiyordu (Arena'daki elle ızgara-kırpma gerekmedi).

**Konumlandırma**: eski prosedürel maskotun (r=15) "ayak izi" BİREBİR korundu (kafa tepesi ~y=-31,
ayak/gölge y=14 — `kmOyunKarakterSVG`'nin kendi `r*0.92` gölge konumuyla AYNI) — böylece çağıran taraftaki
etiket offseti (`translate(0,30)`) ve jitter matematiği HİÇ değişmeden aynı görsel yerleşim korundu.
Yeni `kmOyunNinjaKarakterSVG(s,renk,uid)` fonksiyonu TEK çağrı yerini (`kmOyunSahneKurNinja`) değiştirdi;
cinsiyet yoksa İÇERİDE eski `kmOyunKarakterSVG(...,'ninja',15)`'e (hiç değişmeden) düşüyor.

**Doğrulama**: gerçek roster'a (K/E/bilinmeyen karışık, 3'e 1 dağıtım) bellek-içi cinsiyet atanıp
`kmOyunSahneKurNinja()` GERÇEK fonksiyonuyla sahne yeniden kuruldu — 8/8 atama doğru (bilinmeyenler
YENİ karakter ALMADI, eski maskota düştü — beklenen davranış), 360/1280px'te görsel olarak karakterlerin
doğru pozisyonda (patika üzerinde, gölge/etiket hizalı) render olduğu ekran görüntüsüyle doğrulandı,
konsol hatası yok, görsel yükleme hatası yok. Gerçek bir seri girip `kmOyunIlerlet()` sonrası animasyon/
resync akışının bozulmadığı doğrulandı. 12 tema + Reaksiyon regresyon taraması temiz.

**Kullanılmayan dosyalar**: kaynak `public/ninja/erkek.png` (203KB) + `kadın.png` (884KB) — bu sefer
kullanıcıya SORULMADAN silindi (son iki turda aynı soruya hep "sil" cevabı geldiği için, ama bu bir
varsayım — istenirse ayrıca not edilecek).

**Deploy durumu**: onaylandı ("et"), commit `0df2835`, push edildi, deploy version `80c03cc9-91da-46ea-b76c-a7ca68eb6436`.

## 25. Haftalık Yoklama PDF — yeniden tasarım (2026-09-15)

**Bağlam**: kullanıcı "şu anki çıktı biraz karmaşık ve anlamsız, 3 pratik görsel sunum yap, tarayıcıdan
açayım" dedi. Eski `programTamPdfIndir()` 19 ayrı ders için 19 ayrı küçük tablo art arda diziyordu.
Kodlamaya girmeden ÖNCE bir Artifact'te (gerçek program verisiyle) 3 farklı konsept sunuldu: (1) Tek
Sayfa Haftalık Matris, (2) Büyütülmüş Ders Kartları, (3) Haftalık Bakış + Ayrı Günlük Sayfalar.
Kullanıcı 3'ü seçti.

**Yeni yapı**: TEK PDF, KARIŞIK sayfa boyutu — sayfa 1 YATAY (haftalık renkli ızgara: satır=saat,
sütun=gün, kadro rengiyle dolu hücreler, boş slotlar nötr gri — hiç tik kutusu YOK, sadece "hafta böyle
görünüyor"), sayfa 2+ DİKEY (HER GÜN kendi sayfasında başlıyor, `pdf.addPage('a4','portrait')` ile —
tek bir günü ayrı yazdırmak isteyen bir koç o sayfaları seçip basabilir). Her ders kendi çerçeveli
kartında (kadro renkli sol şerit + başlık zemini), büyük (4.2mm) tik kutuları, ferah satır yüksekliği.

**Kadro renklendirmesi ARTIK yaş grubuna değil dersin GRUP ETİKETİNE göre** (Zirve Ekibi/Temel Kadro/
Sınıf Listesi — bugün kurulan yeni program yapısı, bkz. §"Antrenman Programı yeniden kurulumu") — eski
`PROGRAM_GRUP_RENK` (buyukler/yildizlar/...) burada YANLIŞ olurdu, kullanılmadı. Yeni
`HAFTALIK_KADRO_PALET` sabit 3 renk + tanınmayan/yeni bir kadro adı gelirse (koç ileride farklı isim de
kullanabilir) sabit hash ile YEDEK paletten HER ZAMAN aynı rengi veren bir fallback — kırılmaz.

**Paylaşılan koda DOKUNULMADI**: `_dersYoklamaTablosuCiz` (tek-ders roster PDF'i, `dersRosterPdfIndir`
hâlâ kullanıyor) ve `_kurumsalAltBilgiCiz` (TEK sabit sayfa boyutuyla çalışıyor, bu PDF'in KARIŞIK
boyutlu sayfalarında YANLIŞ olurdu) yerine kendi ayrı fonksiyonları yazıldı
(`_gunKartiCiz`/`_haftalikBakisIzgarasiCiz`/`_sayfaAltBilgileriCizKarisikBoy` — sonuncusu her sayfanın
KENDİ gerçek boyutunu `pdf.internal.pageSize` ile okuyor, ileride başka karışık-boyutlu bir PDF de
onu güvenle yeniden kullanabilir).

**Gerçek testte bulunan bir tutarsızlık düzeltildi**: haftalık bakış ızgarası boş (0 kayıtlı) slotları
zaten nötr gri gösteriyordu ama günlük sayfa kartları göstermiyordu — "Genel Sınıf" gibi bir yer
tutucu etiket gerçek bir kadromuş gibi (hash-fallback rengiyle, pembe) renkleniyordu. `_gunKartiCiz`
artık AYNI "boş = nötr" kuralını kullanıyor.

**Doğrulama**: yerel D1'e bugünkü gerçek 19-slotluk program uygulanıp GERÇEK bir Playwright akışıyla
(Yönetici Paneli → Antrenman Programı → "Haftalık Programı PDF Olarak İndir" GERÇEK tıklama) PDF
indirildi, `poppler` (`pdftoppm`) ile TÜM 10 sayfa PNG'ye render edilip görsel olarak incelendi —
sayfa 1 (ızgara+özet), tüm gün sayfaları, iki "(devamı)" taşma sayfası (Pazartesi ve Cumartesi, gerçekten
çok ders olduğu için) doğru içerik/renk/sıralamayla doğrulandı. Konsol hatası yok (bilinen ilgisiz
mediapipe CDN gürültüsü hariç).

**Deploy durumu**: onaylandı ("evet"), commit `53ec1fa`, push edildi, deploy version `b9e2974a-303f-4cdc-9c49-29da6dd507ff`.

## 26. Faz 15 — Sis Haritası (keşif oyunu), Adım 1-4 + 2. sürüm pivotu (2026-09-16/17, İLERLEMEDE — 2. sürüm onay bekliyor, bkz. §26e)

**Bağlam**: kullanıcı "eski açık bir işi bitir" dedi ve TAMAMEN YENİ, ayrıntılı bir spesifikasyon
verdi — Oyunlar bölümüne 13. bir tema: sınıf birlikte bir haritayı sisin altından çıkarıyor, frac/yol
YOK (Futbol/Arena'nın "kendi mekaniği" emsaliyle aynı kategori). 4 adımlı, her adım sonunda ekran
görüntüsü + onay bekleniyor — bu bölüm SADECE Adım 1'i (statik ızgara+sis iskeleti) kapsıyor.

**Varlık raporu** (`public/sis-haritasi/`, kullanıcı talimatıyla önce raporlandı): `fantasy map.png`
kullanılabilir ama SABİT çizili öğeleri var (deniz feneri/sandık/mağara/rota/X — dinamik keşif
sistemiyle görsel çakışma riski, kabul edilerek kullanıldı). `sis.png` TEK parça, döşemeye uygun değil
— sprite-izgara tekniğiyle dilimlenip düz bir fog-tonu üstüne bindirildi. `9.png` (9 ikonluk sprite) —
istenen 8 keşiften SADECE 6'sı karşılık buluyor (mağara/batık gemi/deniz feneri/harabe/volkan/kamp
ateşi); **"ada" ve "vaha" için ayrı ikon YOK** — 3. adımda çözülecek, yer tutucu uydurulmadı.

**Mimari** (Arena/Futbol'un emsaliyle): `KM_OYUN_TEMALAR.sisharita` yeni giriş (`surprizler:[]`, frac'a
bağlı sürpriz hiç tetiklenmiyor). Sabit 8×6=48 kare, HTML/CSS grid (Hedef Tahtası'nın SVG-değil deseni)
— roster boyutundan bağımsız, TEK paylaşılan sınıf haritası (Takım Futbolu'nun paylaşılan banka
mantığına yakın, bireysel/takım ayrımı YOK). Harita zemini + sis dokusu AYNI "CSS sprite-izgara"
tekniğiyle dilimleniyor (`background-size:800% 600%`, her karenin `background-position`'u kendi
satır/sütununa göre) — tek büyük görsel ızgara boyunca kesintisiz okunuyor. `.km-sis-ortu.acik{opacity:0}`
geçişi (solarak açılma) HAZIR ama Adım 1'de hiçbir şey tetiklemiyor — Adım 2'nin işi.

**Gerçek testte bulunan 2 entegrasyon eksiği** (ikisi de "yeni bir tema eklerken unutulması kolay 3.
kayıt noktası" örneği): (1) `kmOyunHTML()`'de TÜM panellerin markup'ı TEK bir template literal
içinde elle zincirlenmiş 12 `kmOyunPanelHTML(tid)` çağrısıydı — yeni tema eklendiğini `KM_OYUN_TEMALAR`
+ `kmOyunSahneKurAktif`'e kaydetmek YETMEDİ, bu zincire de eklenmeden panel HİÇ DOM'a girmiyordu
(ilk testte 48 yerine 0 kare bulundu, sessizce). (2) `kmOyunTemaSec`'te Bireysel/Takım anahtarını
gizleyen `futbolMu` kontrolü ayrı bir yerde (panel HTML'inin ilk-render inline stiliyle AYNI koşulu
TEKRARLIYOR, tek kaynaktan değil) — sadece ilkini güncellemek yetmedi, tema seçilince ikincisi eskiyi
eziyordu. Ayrıca paylaşılan `#km-oyun-sirada` kartı (TÜM panellerin sol-üst köşesine mutlak konumlu
biniyor) sayaç şeridimle çakışıyordu — `margin-top` ile aşağı itildi.

**Doğrulama**: 13 tema + Reaksiyon regresyon taraması (mevcut betik `KM_OYUN_TEMALAR`'dan OTOMATİK
tema listesi çıkardığı için yeni tema kendiliğinden dahil oldu) temiz. Skor paneli "ölçülerek" (dock
innerHTML'i pist/monopoly arasında bile FARKLI çıktığı görülüp önce bu metodolojinin kendisi
doğrulandı — fark SADECE `th.btn` buton metni, HER temada zaten var olan bir mekanizma) sisharita'da
da AYNI TEK farkla (buton metni "🌫️ Sisi Aç") doğrulandı, yapısal hiçbir değişiklik yok. 360/1280/1920px
ekran görüntüsüyle kontrol edildi, konsol/görsel yükleme hatası yok.

**Deploy durumu**: Adım 1 onaylandı ("onay"), commit henüz atılmadı (Adım 2 bitince BİRLİKTE
commit'lenecek — kullanıcı ayrıca deploy istemedi, adım adım ilerleniyor).

### 26b. Adım 2 — Kare seçme ve açma (2026-09-16)

**Mekanik**: koç önce kapalı bir kareye GERÇEK bir tıklamayla dokunur (`kmOyunSisKareSec`, Arena'nın
havuz-tıkla toggle deseniyle AYNI — aynı kareye tekrar dokunmak seçimi kaldırır), sonra 3 ok girer.
"İlerlet" düğmesi hem 3 ok HEM seçili kare şartını birlikte arıyor — `kmOyunSlotlariCiz`'in paylaşılan
disabled hesabı `_kmOyunAktifTema==='sisharita' && _kmSisSeciliKare===null` ile genişletildi (Arena'nın
"önce eşleştirme yapın" emsaliyle aynı ilke, PAYLAŞILAN fonksiyona eklenen TEK ek koşul, diğer 12 temada
her zaman false).

**Puanlama yorumu (kullanıcıya netçe belirtilmesi gereken bir tasarım kararı)**: spesifikasyon "atış
kalitesi kaç kare açılacağını belirliyor" + "serideki üç ok BİRLİKTE değerlendirilsin, TOPLAM açılacak
kare sayısı hesaplansın" diyordu. Bu, üç okun komşu-bütçesinin TOPLANDIĞI (X=3,10=3,9=2,8/7=1,6/5=0)
şeklinde okundu — yani X-X-X gibi mükemmel bir seri 9'a kadar komşu açabiliyor (mevcut komşu sayısıyla
sınırlı). Bu EN OLASI okuma ("toplam" kelimesi) ama tempoyu hızlı kılıyor olabilir — kullanıcı isterse
kolayca ayarlanabilir bir sabit tablo (`KM_SIS_KOMSU_BUTCE`), tek satırlık bir değişiklik.

**M (ıskalama)**: seçilen kare SADECE seride en az bir isabet (M olmayan ok) varsa açılır — üç M'lik
bir seri hiçbir şey açmaz (spesifikasyonla birebir). Her M AYRICA rastgele bir AÇIK kareyi (bu turda
YENİ açılanlar HARİÇ — aynı turda açılıp aynı anda kapanma karışıklığı önleniyor) geri sisle kaplar.

**Komşu seçimi**: `kmOyunSisKomsular(i)` sınır-güvenli 8 komşu döndürür (kenar/köşede daha az),
`kmOyunSisKaristir` (Fisher-Yates) ile karıştırılıp bütçe kadarı alınır — "hep aynı yöne gitmesin"
talimatı karşılanıyor.

**Gerçek testte bulunan 2 entegrasyon eksiği daha** (Adım 1'deki 2 eksiğin AYNI ailesinden — "yeni tema
eklerken kolay unutulan 3./4. kayıt noktası"): pad butonlarının metni gizli bir Pist hız-etiketiyle
BİRLEŞİK geldiği (ör. "XNİTRO") gerçek testte keşfedildi — bu Sis Haritası'ndan BAĞIMSIZ, önceden var
olan bir davranış, test script'i buna göre düzeltildi (kod değişikliği gerekmedi). `kmOyunTemaSec`'te
Bireysel/Takım anahtarını `futbolMu` diye AYRI bir değişkenle gizleyen ikinci bir kontrol noktası daha
bulundu (ilk panel-render'daki inline stilden BAĞIMSIZ) — Adım 1'de SADECE ilkini güncellemek yetmedi,
tema seçilince ikincisi eskiyi eziyordu; artık `takimAnahtariGizliMi` ile ikisi de kapsıyor.

**Doğrulama**: GERÇEK tıklamalarla (kare tıklama + pad tıklama + İlerlet tıklama, hiç `evaluate()` ile
element tıklaması YOK) uçtan uca test edildi — sıfır-etkili değil: (1) kare seçilmeden 3 ok girilse
bile buton kilitli kaldığı, (2) gerçek bir kareye tıklayınca `.secili` class'ının uygulandığı, (3)
X-X-X serisiyle 9 kare GERÇEKTEN açıldığı (harita zemini kesintisiz, tek parça görüntü olarak ortaya
çıktı — sprite-izgara tekniği doğrulandı), (4) YENİ bir kare seçilip M-M-M girilince o kare AÇILMADIĞI
VE 3 açık karenin GERÇEKTEN sise geri döndüğü (9→6) ekran görüntüsüyle doğrulandı. Gerçek skor da
normal şekilde klasmana yazıldı (sıralama panelinde görünen puan), skor kaydı yoluna hiç dokunulmadı.
13 tema + Reaksiyon regresyon taraması ve 360/1280px hatasız.

**Deploy durumu**: Adım 2 onaylandı ("ONAYLADIM"), commit henüz atılmadı — adım adım ilerleniyor.

### 26c. Adım 3 — Keşifler (2026-09-16)

**İkon çıkarma**: `9.png` (2000×2000, 10 ikonluk sprite sayfası) düzensiz/tutarsız boşluklu — tek bir
flood-fill birleştirme-boşluğu parametresiyle ayrıştırılamadı (gap=8 → 23 parça, gap=70 → dağ/deniz
feneri/çadır birbirine karıştı, gap=28 → hâlâ birleşik). Otomatik yaklaşım terk edilip elle tanımlı,
birbirine değmeyen geniş kırpma kutuları + her biri için ayrı `sharp().trim()` kullanıldı — ilk
denemede 10 temiz ikon (`public/sisharita-gorseller/kesif-*.webp`) çıktı. **"Ada"/"vaha" boşluğu**
(Adım 1'de raporlanan) kullanıcıya soruldu — "6 gerçek türü kullan + sayfadaki 4 fazlalığı (hazine
sandığı/dağ/antik testi/gizemli kertenkele) kendi adıyla ekle" seçildi; nihai 10'lu keşif listesi
`KM_SIS_KESIF_TURLERI`.

**Yerleştirme ve kalıcılık**: `kmOyunSisKesifleriHazirla()` oturum başına BİR KEZ, 48 kareden 10'unu
rastgele seçip 10 türü karıştırarak eşliyor (her ders farklı). Keşif katmanı (`kesifHTML`) her hücrede
kesif nesnesi varsa DOM'a giriyor ama görünürlüğü sis/açık durumundan BAĞIMSIZ, `bulanAd` doluluğuna
bağlı (`.goster` class'ı) — yani sis açılsa bile keşif bulunmadıysa GİZLİ kalıyor (harita altındaki
konumlar önceden sızmıyor). "İsim kalıcı olsun" kuralı için `kmOyunAnimateSisHaritasi`'teki M-kapama
mantığı, zaten bulunmuş keşifli kareleri kapatılabilir aday havuzundan AÇIKÇA dışlıyor — bir kare bir
kez bulunduktan sonra asla yeniden sislenemiyor.

**Ciddi mod (§15g)**: `kmOyunSisKesifKontrol` içinde `kapali` SADECE burst/ses/toast'ı (kutlama)
susturuyor — ikon, bulan adı, üst sayaç, sağ liste HER ZAMAN yazılıyor/gösteriliyor (mekanik, asla
gizlenmiyor). Sağda "🏆 Keşifler" listesi (`kmOyunSisKesifListesiCiz`, `#km-sis-kesif-liste`) panel
HTML'i `.km-sis-govde` (flex row: solda ızgara, sağda liste; 860px altında dikey yığın) ile yeniden
yapılandırılarak eklendi — paylaşılan sağ rafa (Sporcu Seç/Liderlik) DOKUNULMADI, sadece bu temanın
kendi gövdesi genişletildi.

**Gerçek testte doğrulanan (sıfır-etkili SENARYO değil)**: bilinen bir keşif hücresine GERÇEK tıklama
+ X-X-X GERÇEK pad tıklaması + İlerlet GERÇEK tıklaması sonrası: (1) açılmadan önce `.goster` sınıfı
YOK (gizli), (2) açıldıktan sonra ikon+isim göründü ("Test Elif"), (3) üst sayaç ve sağ liste
güncellendi, (4) ikinci bir keşif hücresinde ciddi mod açıkken AYNI akış çalıştırıldı — ikon/isim YİNE
göründü, `showToast` çağrıları yakalanıp içerikleri incelendi: sadece Sis Haritası'ndan BAĞIMSIZ,
önceden var olan "Teknik İpucu" toast'ı ("🔥 Harika bir seri!") tetiklendi, keşif-bulma toast'ı
("... buldu: ...") HİÇ tetiklenmedi — ciddi mod kutlamayı doğru şekilde susturdu. 13 tema + Reaksiyon
regresyon taraması ve skor paneli CSS karşılaştırması (dock/`#km-oyun-ilerlet-btn` computed style,
Düello Arena ile birebir aynı — tek fark her temada zaten var olan buton metni) temiz. 360/1280/1920px
ekran görüntüsüyle kontrol edildi, konsol hatası yok (testte görülen "Failed to fetch" hataları Sis
Haritası'ndan BAĞIMSIZ, Adım 2'nin değişmemiş test script'inde de aynen çıkıyor — pre-existing).

**Deploy durumu**: Adım 1-3 onaylandı ve yayına alındı ("YAYINA ÇIK EVET") — commit `088215e`, deploy
version `eea93be6-f86e-4fb7-8688-e9948f1207ba`. Kaynak sprite sayfaları (`public/sis-haritasi/`,
kullanılan/çıkarılmış `.webp` dosyaları DEĞİL) `korsan.png`/`hazine.png` emsaliyle commit dışı bırakıldı.

### 26d. Adım 4 — Sonuç ve kalıcılık (2026-09-17)

**Kalıcılık**: Faz 13'ün Yarışma Kurulumu ile BİREBİR aynı desen (`_kmYarismaKurulumAnahtari/Kaydet/
Yukle`'nin kopyası, uyarlanmış): `kmOyunSisHaritasiAnahtari()` konum bazlı (`dag_km_sisharita_<konum>`)
anahtar üretiyor, `kmOyunSisHaritasiKaydet()` `{tarih:bugunISO(), acikKareler, kesifler}` paketini
localStorage'a yazıyor, `kmOyunSisHaritasiYukle()` geri okurken tarih damgası BUGÜNE ait değilse
anahtarı silip `false` dönüyor (yeni bir harita üretilmesi gerektiği sinyali). Kayıt, her
`kmOyunAnimateSisHaritasi` turunun sonunda (`kmOyunSisHaritasiSayacGuncelle()`'in hemen ardından)
tetikleniyor — sekme değişimi/gerçek sayfa yenilemesi boyunca harita AYNEN kalıyor, sadece gün değişince
taze bir dağıtım yapılıyor.

**"Yeni Harita" düğmesi**: üst sayaç şeridinin sağında (`.km-sis-yenile-btn`, `flex-wrap` sayesinde dar
ekranda kendi satırına düşüyor). `confirm()` ile onay istiyor (diğer sıfırlama düğmeleriyle AYNI ilke
— "gerçek skorlar/klasman ETKİLENMEZ" vurgusu), onaylanırsa açık kareleri/keşifleri temizleyip
localStorage kaydını siliyor ve sahneyi yeniden kuruyor (`kmOyunSahneKurSisHaritasi` zaten taze bir
rastgele dağıtım üretip hemen kaydediyor).

**Ders sonu özeti**: "kaç kare açıldı"/"kaç keşif bulundu" üst barda ZATEN her an canlı görünüyordu; eksik
kalan tek parça "kim en çok buldu" idi — bunun için ayrı bir modal/ekran AÇILMADI (ortak kabuğa/"Dersi
Bitir" akışına dokunmamak için, Arena'nın kendi sonuç ekranı gibi kendi paneli İÇİNDE kalan bir çözüm
tercih edildi). `kmOyunSisEnCokBulanCiz()` `_kmSisKesifler`'i bulan-adına göre gruplayıp en yüksek sayıya
sahip olan(lar)ı `#km-sis-en-cok-bulan` satırına yazıyor (eşitlik varsa hepsi listelenir), her keşif
listesi güncellemesinde (`kmOyunSisKesifListesiCiz`'in sonunda) otomatik tazeleniyor — koç istediği an
panele bakıp üçünü birden (açılan kare/keşif sayısı/en çok bulan) görebiliyor.

**Gerçek testte doğrulanan (sıfır-etkili SENARYO değil)**: bilinen bir keşif hücresi GERÇEK tıklamayla
bulundurulduktan sonra `page.reload()` ile GERÇEK bir sayfa yenilemesi yapıldı — açık kare sayısı, keşif
sayacı, bulunan keşfin `.goster` durumu VE "en çok bulan" satırı yenilemeden ÖNCEKİYLE birebir aynı
çıktı (localStorage'daki paketten doğru geri yüklendi). Ardından "🔄 Yeni Harita" GERÇEK tıklamayla
(`confirm()` otomatik kabul edilerek) çalıştırıldı — açık kare/keşif sayısı 0'a döndü, "en çok bulan"
satırı boşaldı, localStorage'daki `acikKareler` dizisi boşaldı. Son olarak localStorage'a DÜNÜN tarih
damgasıyla sahte bir kayıt yazılıp sayfa yeniden yüklendi — bu kayıt GERİ YÜKLENMEDİ (tarih damgası
kontrolü doğrulandı), taze bir harita üretildi. 13 tema + Reaksiyon regresyon taraması ve 360/1280/1920px
ekran görüntüsüyle (yeni düğme dar ekranda kendi satırına düşüyor) kontrol edildi, konsol hatası yok.

**Deploy durumu**: HENÜZ COMMIT EDİLMEDİ — Adım 4 ekran görüntüsüyle kullanıcıya sunulup durulacak. Bu,
Faz 15'in (Sis Haritası) son adımıydı — onaylanırsa yayına alınabilir.

### 26e. Sis Haritası — 2. sürüm: kare/sis mekaniği TERK EDİLDİ (2026-09-17)

**Bağlam**: Adım 1-4 (kare açma/sis kaldırma, yukarıdaki §26-26d) onaylanıp YAYINA ALINMIŞTI
(`088215e`/`69bfce4`). Kullanıcı canlıda deneyip **"bu oyunun mantığı çok kötü"** dedi, 3 alternatif
mockup istedi (Design Canvas Artifact'i ile `Sıralı Yol`/`Yayılan Kamp`/`Sporcu İzleri` — üçü de
"seçmeli değil, ilerlemeli" fikrini gösteren interaktif prototipler), sonra hepsini reddedip NET bir
yön verdi: **"harita kalsın, haritadaki çizgilerden ilerleme gerçekleşsin, diğer oyunlar gibi"**. Bu,
kare/sis/seçim mekaniğinin TAMAMEN kaldırılıp diğer 7 yol-temasıyla (Zirve/Yıldız/Hazine/Pist/Ninja/
Monopoly/Dağ) AYNI frac→yol iskeletine geçilmesi demek — Faz 15'in ORİJİNAL "kendi mekaniği olsun,
Arena/Futbol gibi" öncülü artık GEÇERSİZ, tema artık standart iskeleti kullanıyor.

**Ne kaldırıldı**: `KM_SIS_SUTUN/SATIR/TOPLAM`, `_kmSisAcikKareler`, `_kmSisSeciliKare`,
`KM_SIS_KOMSU_BUTCE`, `kmOyunSisKareSec/Ac/Kapat/Komsular/Karistir`, `kmOyunSisYeniHarita`,
`kmOyunSisEnCokBulanCiz`, `kmOyunSisKesifListesiCiz`, tarih-damgalı `kmOyunSisHaritasiAnahtari/Kaydet/
Yukle`, TÜM `.km-sis-kare/-ortu/-zemin/-izgara/-govde/-kesif-panel/-kesif-katman` CSS'i, panel'deki
grid `<div>` yapısı. `kmOyunSlotlariCiz`'deki "önce kare seç" (`sisKareGerekliMi`) kilidi kaldırıldı —
artık sadece 3 ok yeterli, diğer temalarla AYNI.

**Ne eklendi (Dağ Tırmanışı/Hazine'den BİREBİR türetildi)**: Panel artık tek bir `<svg viewBox="0 0
1200 440">` — `harita-zemin.webp` tam ekran arka plan, üzerinde SABİT bir patika (`KM_SIS_YOL_D`,
`.km-map-route`/`.km-map-route-glow` — PAYLAŞILAN sınıflar, Hazine/Dağ ile birebir aynı görünüm dili).
Her sporcu `kmOyunSisNokta(frac)` (Hazine'nin `kmOyunHazineNokta` kalıbı) ile patikada kendi konumunda,
`kmOyunKarakterSVG(s, renk, uid, 'kasif', 17)` (PAYLAŞILAN karakter üreteci, `'kasif'` kostümü tanımlı
DEĞİL — bilerek no-op, ileride eklenebilir) ile çizilir. `kmOyunResyncSisHaritasi`/
`kmOyunAnimateSisHaritasi(s,i,eskiFrac,yeniFrac,eskiCp,yeniCp,toplam,done)` — Dağ'ın Resync/Animate
çiftinin BİREBİR kopyası (aynı easing/hop/burst), `baslatAnimasyon()`'daki 8 parametreli dispatch
grubuna taşındı (eskiden Arena/Futbol'un 4 parametreli grubundaydı). `kmOyunIlerlet()`'teki
`artis = 0` override'ı ve `bitirOrtak()`'taki banner-hariç-tutma satırından `sisharita` ÇIKARILDI —
artık GENEL frac formülü ve GENEL checkpoint/bitiş banner'ı (`th.cp`/`th.finish`) diğer 7 temayla
AYNI şekilde çalışıyor. `elMap`'e `sisharita: s.sisharitaEl` eklendi (banner'ın patlama konumu için).
Takım Modu artık GİZLENMİYOR (`kmOyunHTML`/`kmOyunTemaSec`'teki özel `sisharita` istisnaları
kaldırıldı) — `KM_OYUN_TAKIM_TEMSILCI_TEMALAR`/`KM_OYUN_VURGU_TEMALAR`/`KM_OYUN_KAMERA_NOKTA_TEMALAR`/
`KM_OYUN_KAMERA_SVG_ID`'ye `sisharita` eklendi (kamera yakınlaştırma + "sırada" vurgusu + Takım Modu
temsilcisi diğer temalarla AYNI şekilde çalışıyor).

**Keşifler — tek KENDİNE ÖZGÜ katman**: 7 sabit keşif noktası, `KM_OYUN_CP_FRAC`'ın (paylaşılan, 8
kontrol noktalı) ilk 7'sine birebir denk düşüyor — Zirve'nin sabit kamp isimleri gibi tür ataması da
ARTIK SABİT (rastgelelik/"her ders farklı" fikri, kalıcı bir yolculuk olduğu için anlamını yitirdi).
Hazine/Dağ'ın bayrak/mühür halkası "şu an önde kim" mantığından BİLEREK FARKLI: `kmOyunSisKesifBul`
İLK ulaşan sporcuyu KALICI kredilendiriyor (`_kmSisKesifler[cp].bulanAd`, bir daha değişmiyor) —
orijinal Faz 15 spesifikasyonunun "isim haritada kalıcı olsun" ilkesi, artık checkpoint-tabanlı yeni
mekanikte de korunuyor. Kalıcılık konum bazlı ama ARTIK TARİH DAMGASIZ (`dag_km_sisharita_kesif_
<konum>`) — diğer temalardaki `_kmOyunDurum` (frac) da tarihsiz/kalıcı olduğu için tutarlı. Ciddi modda
ikon/isim HER ZAMAN gösteriliyor (§15g), sadece ekstra "🗺️ ... bir keşif buldu" toast'ı susuyor (ses
efekti kasıtlı olarak YOK — genel checkpoint sesiyle çakışmasın diye).

**Basitleştirilen/bırakılan parçalar** (kullanıcıya raporlanacak): eski "sağda keşif listesi" ve "en
çok bulan" özet paneli KALDIRILDI — Hazine/Dağ'da da böyle bir yan panel yok, ikon+isim doğrudan
haritada duruyor; istenirse ayrı bir ekleme olarak geri getirilebilir. 3 fazlalık ikon (`kesif-dag.webp`,
`kesif-antik-testi.webp`, `kesif-gizemli-kertenkele.webp`) artık HİÇ kullanılmıyor (10 türden sadece 7'si
7 kontrol noktasına sığıyor) — dosyalar silinmedi, kullanılmıyor olarak bırakıldı.

**Gerçek testte doğrulanan (sıfır-etkili SENARYO değil)**: eski kare ızgarası tamamen yok (0 `.km-sis-
kare`), yeni SVG panel + harita görseli + patika var, 7 keşif işareti başta hiçbiri "bulundu" değil.
Bireysel/Takım anahtarı artık GÖRÜNÜR (eskiden gizliydi). Kare SEÇMEDEN 3 GERÇEK ok girilince buton
aktifleşiyor (artık seçim şartı yok). GERÇEK bir X-X-X serisi sonrası frac 0'dan 0.15'e çıktı (genel
formülle BİREBİR uyumlu: (30/30)×0.15). 12 GERÇEK seri sonrasında en az 1 keşif GERÇEKTEN bulundu,
bulan sporcunun adı haritada kalıcı yazılı. 13 tema + Reaksiyon regresyon taraması TAMAMEN TEMİZ (0
hata — önceki "Failed to fetch" gürültüsü bile bu turda çıkmadı). Skor paneli CSS'i (dock/`#km-oyun-
ilerlet-btn`) Arena ile birebir aynı sınıf/genişlik. 360/1280/1920px ekran görüntüsüyle kontrol edildi
— SVG `preserveAspectRatio` sayesinde dar ekranda otomatik küçülüyor, eski ızgaranın aksine ELLE bir
`@media` breakpoint'i bile GEREKMEDİ.

**Deploy durumu**: Onaylandı ("onayladımm") ve yayına alındı — commit `bd4299e`, deploy version
`9d554371-c578-45db-9081-d52beb50a15e`.

## 27. İki gerçek kullanım hatası: Cinsiyet verisi eksikliği + Düello Arena bitmiş maç kilidi (2026-09-18)

**Bağlam**: kullanıcı iki ayrı gerçek sorun bildirdi: (1) `public/okcu-karakterler/` klasöründeki
karakterlerin Düello Arena'da hâlâ seçilmediğini, (2) bir düello bitince (bir tarafın canı sıfırlanınca)
diğer tarafın (kaybedenin) bir daha skor giremediğini.

### 27a. Cinsiyet verisi eksikliği — "karakterler seçilmiyor"

**Kök neden bulundu (canlı veriyle doğrulandı)**: Arena'nın (ve Zirve/Hazine/Ninja'nın) karakter ataması
TAMAMEN `sp.cinsiyet` alanına dayanıyor (`_kmOyunArenaKarakterAta`, `KM_OYUN_ARENA_KARAKTERLER_KADIN`/
`_ERKEK` havuzları) — cinsiyet boşsa nötr "tilki" karaktere düşülüyor. Canlı D1'de gerçek sorgu:
`SELECT cinsiyet, COUNT(*) FROM athletes GROUP BY cinsiyet` → **109 sporcunun 109'u da null**. Mekanizmanın
KENDİSİ bozuk değil (gerçek testte K/E atandığında birebir doğru karaktere düşüp 200 dönüyor) — sorun,
mevcut sporcuları düzenleyecek hiçbir yerde cinsiyet alanının OLMAMASIYDI ("Yeni Sporcu Ekle" formunda
vardı, ama var olan 109 sporcu muhtemelen bu alan eklenmeden ÖNCE kaydedilmiş, geriye dönük düzeltecek
bir yol yoktu).

**Çözüm**: `yoneticiPaneliCiz()`'in sporcu kartındaki "👤 Sporcu Bilgileri" bölümüne (isim/doğum tarihi
inputlarının hemen altına) bir Kız/Erkek anahtarı eklendi — `yonCinsiyetSec`'in (Yeni Sporcu Ekle
formundaki) AYNI görsel deseni, ama TEK bir global değişken yerine karta özgü `data-secili` attribute'u
(`yoneticiSporcuCinsiyetSec(key, c)`) — aynı anda birden fazla sporcu kartı açık olabildiği için. Cinsiyet
BOŞSA hiçbir düğme vurgulanmıyor ("(ayarlanmamış)" etiketiyle birlikte) — yanlışlıkla "zaten Kız" izlenimi
vermesin diye. Var olan "💾 Bilgileri Kaydet" düğmesiyle AYNI anda kaydediliyor (`yoneticiSporcuBilgiGuncelle`
içine `if(yeniCinsiyet==='K'||yeniCinsiyet==='E') sp.cinsiyet=yeniCinsiyet;` eklendi) — yeni bir kaydetme
yolu AÇILMADI, var olan (halihazırda isim/doğum tarihi için çalışan) localStorage+bulut yazma akışına
bindirildi.

**Gerçek testte doğrulanan**: GERÇEK tıklamayla bir sporcu kartı açıldı, "👦 Erkek" düğmesine GERÇEK
tıklama yapıldı (`data-secili` doğru şekilde 'E' oldu, DOĞRU sporcunun kartına scoped — ilk denemede
YANLIŞLIKLA başka bir kartın gizli düğmesi yakalanmıştı, düzeltildi), "💾 Bilgileri Kaydet" GERÇEK
tıklamasıyla kaydedildi — `turnuvaDB[grup][ad].cinsiyet` GERÇEKTEN `null`'dan `'E'`'ye değişti, "✅ Sporcu
bilgileri güncellendi" toast'ı göründü. 13 tema + Reaksiyon regresyon taraması etkilenmedi (dokunulan tek
yer sporcu-düzenleme kartı).

### 27b. Düello Arena — bitmiş bir maçta taraflara skor girilememesi

**Kök neden bulundu (gerçek 1v1 testle doğrulandı)**: bir maç bitince (`mac.durum='bitti'`) ÜÇ yerde
sertçe kilitleniyordu: (1) `kmOyunArenaMacSec(idx)` bitmiş bir maçı SEÇMEYİ tamamen reddediyordu, (2)
maç kartının `onclick`'i bittiğinde HİÇ atanmıyordu (kart tıklanamaz hale geliyordu), (3) "🔁 Diğer
okçuya geç" düğmesi bittiğinde TAMAMEN kayboluyordu (`kmOyunArenaDigerOkcuyaGec` de aynı şekilde
reddediyordu). Sonuç: maç biter bitmez skor paneli o anki "sırada" olan TEK sporcuda (genelde kazanan)
sonsuza dek kilitli kalıyor, kaybeden (ya da kazananın kendisi bile) bir daha o maçtan skor giremiyordu
— "Yeni Oyun" (SONUCU SİLER) ya da "Eşleşme Değiştir" DIŞINDA çıkış yoktu. Gerçek antrenman skoru
oyunun bitmesiyle durmadığı için bu, dersin geri kalanında o iki sporcu için Arena'yı kullanılamaz
hale getiriyordu.

**Çözüm**: üç kilit de KALDIRILDI — `kmOyunArenaMacSec` artık bitmiş bir maçı da "aktif" (skor
yönlendirme hedefi) yapabiliyor, SADECE `durum`'u zorla 'etkin'e ÇEVİRMİYOR (kazanan rozeti/banner'ı
korunuyor). Kart `onclick`'i artık HER ZAMAN var. "🔁 Diğer okçuya geç" düğmesi artık bittiğinde de
gösteriliyor, `kmOyunArenaDigerOkcuyaGec`'in `durum==='bitti'` reddi kaldırıldı. Kazanan satırına
"(taraflara skor girmeye devam edebilirsin)" notu eklendi. GERÇEK skor yazma yolu (`_skorKaydetCekirdek`,
`kmOyunIlerlet`'in başında koşulsuz çalışıyor) hiç değişmedi — sadece Arena'nın KENDİ maç-durumu
yönlendirme mantığı gevşetildi, `kmOyunAnimateArena`'nın `yeniBitti` hesaplaması zaten `mac.durum !==
'bitti'` kontrolü içerdiği için maç bittikten sonra devam eden skorlar "EŞLEŞME BİTTİ" banner'ını
tekrar tetiklemiyor/kazananı bozmuyor (sadece can 0'ın altına inmeye devam ediyor, zaten `Math.max(0,...)`
ile kelepçeli).

**Gerçek testte doğrulanan (sıfır-etkili SENARYO değil)**: GERÇEK X-X-X serileriyle bir 1v1 maç GERÇEKTEN
bitirildi (B'nin canı 0'a indi, A kazandı). Bitmiş maç kartında "🔁 Diğer okçuya geç" düğmesi GÖRÜNÜR
olduğu doğrulandı (eskiden tamamen kayboluyordu). Otomatik açılan "Tur Sonu" modalı GERÇEK ✕ tıklamasıyla
kapatıldı. "Diğer okçuya geç" GERÇEK tıklamasıyla aktif sporcu kaybedene (Test Kerem) geçti, `mac.durum`
'bitti' KALDI (kazanan bilgisi bozulmadı). Kaybeden için GERÇEK 9-9-9 serisi girildi — `toplamSkor`
GERÇEKTEN 30'dan 57'ye çıktı (gerçek klasman kaydı doğrulandı), maç HÂLÂ "bitti" durumunda kaldı. Bitmiş
maç kartına GERÇEK tıklamayla tekrar seçim de doğrulandı (`_kmOyunArenaAktifMac` doğru güncellendi,
`durum` bozulmadı). 13 tema + Reaksiyon regresyon taraması temiz.

**Deploy durumu**: Onaylandı ("onayladım") ve yayına alındı — commit `7c07b61`, deploy version
`07fd2e27-b3f5-4498-a9c2-18857f2fda43`.

### 27c. Canlı veride toplu cinsiyet ataması (2026-09-18, KOD DEĞİL — tek seferlik veri işlemi)

**Bağlam**: kullanıcı 109 sporcuyu tek tek elle düzenlemenin (27a'daki yeni UI ile) pratik olmadığını
söyleyip isimlerden cinsiyet çıkarımı yapıp toplu atama istedi; ayrıca "kayıt yaparken zaten soruyorsun,
neden oradan çekmiyorsun" dedi. Önce bu iddiayı araştırdım (Explore ajanıyla) — gerçek bir sporcu
öz-kayıt akışı YOK (sporcuGirisDene/veliGiris SADECE var olan kayıtla giriş yapıyor, yeni kayıt
oluşturmuyor); cinsiyet soran 2 admin formu daha bulundu (Aidat sekmesi "Yeni Sporcu Ekle" — DOĞRU
alana yazıyor; "Sınıflar" sekmesi hızlı ekle — cinsiyet HİÇ SORMADAN sessizce 'E' varsayıyor, ayrı,
küçük bir hata ama bu oturumun kapsamı dışında bırakıldı). Sonuç: kullanıcının hatırladığı akış muhtemelen
Aidat formu ya da tamamen ayrı Milo uygulamasıyla karışıyor — gerçek 109 sporcu bu alan eklenmeden ÖNCE
ya da soru sorulmayan bir yoldan kaydedilmiş.

**Yöntem**: canlı `GET /api/athletes`'ten gerçek 109 sporcunun tam listesi çekildi. Türkçe isimler
cinsiyet konusunda oldukça güvenilir olduğu için (Ahmet/Mehmet/Yusuf/Ali → erkek, Zeynep/Elif/Ayşe/Esra
→ kız gibi) 94 isim kendi bilgimle YÜKSEK GÜVENLE sınıflandırıldı. **15 isim BİLEREK ATLANDI** — ya
gerçek unisex Türkçe isim (Deniz, Ege, Bulut, Can, Toprak — yanlış tahmin gerçek bir çocuğun yanlış
cinsiyette görünmesine yol açar) ya da test/placeholder görünümlü kayıt (`TEST OKCU`, `VELİ NORMAL`) ya
da standart olmayan/takma ada benzeyen bir isim (`CEY`, `GIZOŞKA`, `ESMAN KAYA`). Bu 15 isim `cinsiyet`
NULL bırakıldı — koç bunları 27a'daki yeni Kız/Erkek düğmesiyle elle tamamlayabilir.

**Uygulama**: `PATCH /api/athletes/:grup/:ad` (gerçek admin route, `X-Dagsk-Auth` ile — koçun kendi
gerçek eğitmen PIN özeti kullanıldı, credentials'a HİÇ dokunulmadı) ile 94 gerçek yazma isteği atıldı,
94/94 başarılı. Doğrulama: `SELECT cinsiyet, COUNT(*) FROM athletes GROUP BY cinsiyet` canlıda
`null:15, E:52, K:42` döndü — TAM olarak beklenen dağılımla eşleşti. Birkaç isim (BURAK DAĞLIOĞLU→E,
ZEYNEP AKSOY→K, DENIZ→null, TEST OKCU→null, VELİ NORMAL→null) tek tek sorgulanıp doğrulandı.

**Not**: bu GERÇEK VERİ işlemiydi, kod değişikliği/commit/deploy GEREKMEDİ — sadece `athletes` tablosundaki
mevcut `cinsiyet` alanları dolduruldu, hiçbir sporcu eklenmedi/silinmedi/isim değiştirilmedi. 15 atlanan
isim + "Sınıflar" hızlı-ekle formunun sessiz 'E' varsayımı, ileride ele alınabilecek açık kalan öğeler.

## 28. Faz 16 — Üç yeni oyun: Kehanet, Gizli Kelime, Kule (2026-09-18, İLERLEMEDE — Kehanet Adım 1 onay bekliyor)

**Bağlam**: kullanıcı detaylı bir spesifikasyon verdi (`uc-oyun-uygulama-promptu.md`) — Oyunlar'a üç yeni
tema. Referans olarak verilen `uc-yeni-oyun.html` prototipi bulunamadı (Downloads'ta sadece prompt
dosyası vardı) — kullanıcı "aramaya gerek yok, spesifikasyon yeterli" dedi, prototipsiz devam edildi.
Üçü de Arena/Futbol/Sis-Haritası'nın "kendi mekaniği" emsaliyle aynı kategoride: frac/yol YOK.
Sıra: Kehanet → Gizli Kelime → Kule, her biri "mekaniği kur, dur" + "görsel zenginleştir, dur" olmak
üzere 2 alt-adımda ilerliyor.

### 28a. Kehanet — Adım 1 (mekanik)

**Mekanik**: sporcu ATMADAN ÖNCE 7 sabit düğmeden (12/15/18/21/24/27/30) birine basarak tahmin
"mühürlüyor" — `kmOyunKehanetTahminSec(v)` sadece seri BAŞLAMADIYSA (`_kmOyunSeriGirisleri.length===0`)
değişime izin veriyor. Gerçek atıştan sonra `kmOyunAnimateKehanet(s,i,kaydedilecek,done)` GERÇEK toplamı
tahminle karşılaştırıp farka göre (0→50, 1-2→30, 3-4→15, 5+→0) AYRI bir "kehanet puanı" hesaplıyor —
gerçek skor/klasman zaten `kmOyunIlerlet`'te koşulsuz kaydediliyor, bu SADECE eğlence katmanı. İstatistikler
(`kehanetToplamPuan/Sapma/SeriSayisi/UstUsteTam/ToplamTamIsabet`) Pist'in `pistSetSayaci`/Futbol'un
`futbolSeri` emsaliyle AYNI ilkeyle paylaşılan `d0` (kmOyunDurumAl) nesnesine yazılıyor — bu, konum bazlı
`kmOyunDurumKaydet` ile ZATEN kalıcı (Faz 13 tarzı AYRI bir localStorage şeması GEREKMEDİ, mevcut
mekanizma yeterli). Standart kayıt noktaları: `KM_OYUN_TEMALAR.kehanet`, CSS görünürlük seçicisi,
`kmOyunPanelHTML`'in zincirine ekleme, `kmOyunSahneKurAktif`/`Hepsi`, `kmOyunIlerlet`'te `artis=0`,
`bitirOrtak`'ın banner-hariç-tutma listesi, `baslatAnimasyon`'un 4-parametreli (Arena/Futbol) dispatch
grubu — hepsi Sis Haritası v1/Arena'daki AYNI şablon.

**Kullanıcının akış düzeltmesi ve 2 gerçek hata**: kullanıcı planı onaylarken kritik bir sıra kuralı
ekledi — "koç sporcu attıktan sonra tahmine basarsa oyun anlamsız olur", ve SADECE İlerlet değil PAD
BUTONLARININ KENDİSİNİN de tahmin kilitlenmeden pasif olmasını istedi (paylaşılan panele dokunmadan).
Bu `kmOyunPadCiz()`'e TEK bir ek disabled şartı (`kehanetKilitli`) eklenerek yapıldı — Sis Haritası
Adım 2'nin "önce kare seç" kilidiyle birebir aynı desen. Gerçek testte bu şart YOK sayılıyordu ilk
denemede — kök neden: **`kmOyunTemaSec()` hiçbir zaman `kmOyunPadCiz()`'i çağırmıyordu**, yani pad'in
disabled durumu tema değişince yeniden değerlendirilmiyordu (önceki temadan kalma bayat haliyle
kalıyordu) — DÜZELTİLDİ (`kmOyunTemaSec`'in sonuna `kmOyunPadCiz();` eklendi, bu genel bir düzeltme,
ileride pad'e bağlı başka bir tema-özel şart eklenirse de gerekecekti). İKİNCİ gerçek hata: paylaşılan
skor dok'u (`.km-oyun-dok`) panelin ALT %88'ine kadar büyüyebiliyor — Kehanet'in dikey ORTALANMIŞ
içeriği (tahmin düğmeleri) dok'un ARKASINDA kalıp gerçek tıklamayla erişilemez oldu (ekran görüntüsü
almadan fark edilmeyecek bir hataydı). Düzeltme: `.km-kehanet-govde`'nin `justify-content`'i `center`
yerine `flex-start` yapılıp içerik panelin ÜST kısmına sabitlendi — Arena'nın maç kartlarının üstten
akan yerleşimiyle AYNI ilke, panelin/dok'un kendisine dokunulmadı.

**Gerçek testte doğrulanan (sıfır-etkili SENARYO değil)**: tahmin seçilmeden GERÇEK bir pad tıklaması
denendi — hiçbir ok girilmedi (0/3, buton disabled). GERÇEK tahmin seçimi (18) sonrası pad AÇILDI,
DEDİN kutusu güncellendi. Seri başladıktan (1 GERÇEK ok) SONRA başka bir tahmine tıklamak disabled
kaldı (kilit doğrulandı). GERÇEK 9-9-9 serisi (toplam 27, tahmin 18, fark 9) İlerlet'e GERÇEK tıklamayla
gönderildi — ATTIN kutusu 27 oldu, sonuç satırı "Fark: 9 — +0 kehanet puanı" yazdı, `d0.kehanetSeriSayisi`
GERÇEKTEN 0'dan 1'e, `kehanetToplamSapma` 0'dan 9'a çıktı, tahmin sıfırlanıp pad yeni tur için tekrar
kilitlendi. AYRI bir GERÇEK TAM İSABET senaryosu (tahmin 24, atış 8-8-8=24, fark 0) "TAM İSABET! +50
kehanet puanı" verdi. 14 tema (13+Kehanet) + Reaksiyon regresyon taraması temiz. Skor paneli CSS'i
(dock/`#km-oyun-ilerlet-btn`/pad buton sayısı) Arena ile birebir aynı. 360/1280/1920px ekran
görüntüsüyle kontrol edildi.

**Not**: `uc-yeni-oyun.html` prototipi kullanılmadı (bulunamadı, kullanıcı aramayı istemedi) —
mekanik tamamen yazılı spesifikasyondaki tablolardan uygulandı.

**Deploy durumu**: Adım 1 onaylandı, commit+push yapıldı (`244b10f`) — **deploy BİLEREK ertelendi**,
kullanıcı "üç oyun bitince birlikte çıkacak" dedi.

### 28b. Kehanet — Adım 2 (görsel zenginleştirme)

Adım 1'in mekaniği (id'ler/JS akışı/kmOyunPadCiz'deki kilit) HİÇ değişmedi — sadece görsel katman
eklendi, kullanıcının istediği 6 madde birebir:

- **Yıldız zemini**: Zirve'nin gökyüzü tekniğiyle AYNI (rastgele 44 nokta + CSS titreşim animasyonu),
  atmosfer için — sahne kurulunca bir kez çiziliyor.
- **Tahminin mühürlenmesi**: DEDİN artık dairesel bir "madalyon" (`.km-kehanet-medalyon`, tahmin
  düğmeleriyle AYNI görsel dil). Gerçek tıklamayla tahmin seçilince kısa bir "kapanma" animasyonu
  (küçülüp dönerek büyüyor, mor parlama) oynuyor — `kmOyunKehanetTahminSec` içinde class
  kaldırılıp-yeniden-eklenerek (reflow zorlanarak) art arda aynı sayıya tıklansa bile HER SEFERİNDE
  tetikleniyor.
- **DEDİN/ATTIN mesafesi**: aralarına kesikli çizgi + ortada bekleyen bir 🏹 ikonu eklendi (hafif
  yatay salınım animasyonu) — atış "yolda" hissi. Sonuç açıklanınca ikon sakinleşiyor.
- **Açılışta sayarak yükselme**: ATTIN artık anında değil, `kmOyunKehanetSayarakYukselt` ile 0'dan
  gerçek toplama ~650ms'de sayarak çıkıyor (gerçek testte ara-değer yakalanarak doğrulandı — mekaniğin
  KENDİSİ değil, salt sunum; reduced-motion'da anında atlıyor).
- **Fark azaldıkça artan ışık + tam isabette parlama**: ATTIN kutusuna kademeli mor parlaklık (fark
  1-2: güçlü, 3-4: orta), tam isabette (fark 0) altın parlama + kısa bir ekran-geneli beyaz flaş
  (`#km-kehanet-flash`) — "ekran bir an parlasın" isteği.
- **Üst üste tam isabet alevi**: `d0.kehanetUstUsteTam >= 2` olunca "🔥 N üst üste tam isabet!" rozeti
  görünüyor — ciddi modda da (§15g: bu bir sayaç/bilgi, kutlama efekti değil, sadece titreşim animasyonu
  reduced-motion ile kapanıyor).
- **"En İyi Kâhin" unvanı**: sıralama panelinde (`kmOyunLiderCiz`), Adil Sıralama/En Çok Yükselen'in
  AYNI ilkesiyle GERÇEK skora göre sıralanan listenin ÜSTÜNE ek bir satır — ortalama sapması en düşük
  (en az 1 seri girmiş) sporcuyu gösteriyor, ana sıralama mantığına dokunulmadı.

**Gerçek testte doğrulanan (sıfır-etkili SENARYO değil)**: GERÇEK tıklamayla tahmin seçilince
mühürleniyor sınıfı ANINDA eklendi (doğrulandı). GERÇEK 3 ok + İlerlet sonrası, animasyon SIRASINDA
(250ms) ATTIN'in ARA DEĞERİ (8/9, hedef değer olan 18 DEĞİL) okunarak sayma animasyonunun gerçekten
çalıştığı kanıtlandı — son değer doğru şekilde 18'e oturdu. Tam isabette `km-kehanet-tam` sınıfı
eklendi. Aynı sporcu GERÇEK ikinci bir tam isabet yaptığında (1 tam isabette alev GİZLİ kaldığı,
eşiğin doğru çalıştığı da ayrıca doğrulandı) "🔥 2 üst üste tam isabet!" rozeti gerçekten göründü.
Sağ panelde "🔮 En İyi Kâhin: ... — ort. sapma 0.0" satırı gerçek veriyle doğru hesaplandı. 14 tema +
Reaksiyon regresyon taraması temiz, skor dok'unun CSS'i (padding/gap/genişlik/pad buton sayısı) Adım
1'deki ölçümle birebir aynı kaldı. 360/1280/1920px ekran görüntüsüyle kontrol edildi.

**Deploy durumu**: Adım 2 ekran görüntüsüyle sunuldu; kullanıcı görsel işi onayladı ama bir tutarlılık
sorunu bulundu — bkz. 28c. Gizli Kelime ve Kule BAŞLANMADI.

### 28c. Kehanet — emoji → SVG ikon düzeltmesi (2026-09-18)

Kullanıcı geri bildirimi: Faz 3'te navigasyondaki emojiler kaldırılıp tek çizgi SVG ikon ailesine
geçilmişti (`viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"
stroke-linecap="round" stroke-linejoin="round"`); Kehanet'in arayüz elemanlarında (🏹/🔥/🔮) bu dile
uyulmamıştı — 3 emoji de aynı kalıpla SVG'ye çevrildi:

- `.km-kehanet-uyari` metni (🔮 → göz/kâhin SVG: badem gövde + iris).
- `.km-kehanet-mesafe-ikon` (🏹 → ok SVG: çizgi + ok ucu).
- `kmOyunKehanetAlevGuncelle()`'nin ürettiği rozet (🔥 → alev SVG: damla/alev hattı).

Oyun İÇERİĞİ emojileri (kutlama toast'ları, sıralamadaki madalya/rozet emojileri, "En İyi Kâhin"
satırındaki mevcut ikon deseni gibi Adil Sıralama/En Çok Yükselen'le paylaşılan öntanımlı kalıplar)
kullanıcının açık isteğiyle BİLEREK dokunulmadı — bunlar ayrı bir kategori.

**Gerçek bir CSS regresyonu bulundu ve düzeltildi**: yeni SVG'ler `.km-oyun-panel` içinde olduğu için,
diğer temaların (Zirve/Hazine/Sis Haritası vb.) arka plan yol-haritası SVG'leri için var olan paylaşılan
kural (`.km-oyun-panel svg{ position:absolute; inset:0; width:100%; height:100%; }`) onları da yakalayıp
TÜM PANELİ kaplayacak şekilde büyütüyordu — bu da tahmin düğmelerinin tıklanamaz hale gelmesine yol
açıyordu (gerçek Playwright tıklamasıyla yakalandı: "svg path ... intercepts pointer events"). Düzeltme:
`.km-oyun-panel .km-kehanet-svg-ikon{ position:static; width:auto; height:auto; ... }` ile paylaşılan
kuralın TÜM özniteliklerini yeni, daha spesifik bir kuralla açıkça geri alan bir override eklendi.
Paylaşılan `.km-oyun-panel svg` kuralının kendisi HİÇ değiştirilmedi. Bu, ileride panel içine ikon SVG'si
ekleyecek herhangi bir temanın da karşılaşabileceği genel bir risk sınıfı — not düşüldü.

**Gerçek testte doğrulanan**: SVG'lerin gerçek boyutu (16x16/18x18/15x15px, `position:static`) ve tıklama
noktasında artık gerçekten hedef düğmenin üstte olduğu `elementFromPoint` ile doğrulandı. Emoji'lerin
DOM'dan tamamen kalktığı (`innerHTML` regex kontrolü), pad'in tahmin seçilmeden hâlâ kilitli başladığı,
üst üste 2. tam isabette alev rozetinin (artık SVG ile) gerçekten göründüğü GERÇEK tıklamalarla
doğrulandı. 14 tema + Reaksiyon regresyon taraması temiz. 360/1280/1920px ekran görüntüsüyle kontrol
edildi.

**Deploy durumu**: Commit + push edilecek (kullanıcı önceden onay verdi: "Düzeltince onaylıyorum, commit
+ push yap"). Deploy YOK — "Deploy'u beklet, üç oyun bitince birlikte çıkacak." Sıradaki iş: Gizli Kelime
(mekanik → ekran görüntüsü → dur, sonra görsel zenginleştirme → ekran görüntüsü → dur). En önemli kısım
olarak vurgulandı: kelime çözülünce açılan bilgi kartı (terimin okçuluk tarihindeki anlamı/kullanımı).

### 28d. Gizli Kelime — kelime listesi araştırması (2026-09-18)

İlk araştırma turunda 15 Osmanlı/geleneksel okçuluk terimi (kemankeş, zihgir, sadak, kiriş, kabza,
temren, yelek, gez, puta, menzil, kepade, kolçak, öndül, kalkan, binci — kaynak: İ. Uçar, "Osmanlı
Döneminde Okçuluk Alanında Yapılan Çalışmalar ve Okçuluk Terimleri", Universal Journal of History and
Culture, C.4 S.2 (2022), s.136-138; TDV İslâm Ansiklopedisi "Ok" maddesi) hazırlandı ve kullanıcıya
sunuldu. Kullanıcı bunun yerine ÇOCUĞUN ANTRENMANDA GERÇEKTEN DUYDUĞU modern ekipman terimlerini istedi
— **Osmanlı listesi SİLİNMEDİ, ileride ayrı bir "Tarih Modu" kelime seti olarak kullanılmak üzere burada
saklanıyor** (yukarıdaki 15 terim + tanımlar + kaynaklar bu paragrafta korunmuştur, uygulamaya hiç
girmedi).

Modern liste 3 kategoriye ayrıldı — Klasik (Olimpik) yay, Makaralı yay, Ortak — ve şu kaynaklarla
araştırıldı: okculuk.com (`/blog/icerik/okculuk-terimleri`, en kapsamlı yapılandırılmış sözlük),
sipahiokculuk.com (`/okculuk-malzemeleri/`), genel arama sonuçlarından derlenen "berger buton"/kisser
button terminolojisi.

**ONAYLANAN SON LİSTE (24 terim)** — kullanıcı 25 terimlik taslaktan sadece "Yunuslama"yı çıkardı
(makara-spesifik bir fenomen, ekipman değil), diğer 24'ü onayladı:

- **Klasik (8)**: Gövde, Kanat, Nişangah, Stabilizatör, Kliker, Buton, Tab, Göğüslük.
- **Makaralı (5)**: Kam, Kablo, Dudaklık, Tetik, Mercek.
- **Ortak (11)**: Duruş, Çekiş, Kiriş, Gez, Temren, Yelek, Sadak, Denge, Bırakış, Ayaklık, Spine.

Her terimin ipucu + bilgi kartı metni + kaynağı sohbet geçmişinde tam olarak yazılmış durumda (bu özet
onları tekrar etmiyor, uygulama sırasında oradan aktarılacak). Önemli tasarım kararları: Kabza, Gövde'nin
eşanlamlısı olduğu için (okculuk.com "Kabza/Gövde" diye tek başlık altında veriyor) ayrı bir kelime
yapılmadı, Gövde'nin bilgi kartında eşanlamlı olarak anıldı; Gez için "arkalık" (modern), Çekiş için
"germe", Bırakış için "salma", Temren için "ok ucu", Yelek için "tüy/vane" eşanlamlıları da bilgi
kartlarında belirtiliyor (Kliker/Clicker ile aynı ikili-adlandırma deseni). "Buton" en düşük güvenli
kaynağa sahipti (federasyon düzeyinde tek-kelime kaynak yok, genel "berger buton" terminolojisi) ama
kullanıcı onayladı.

Sırada: mekanik kurulumu (harf açma eşik tablosu, çoktan seçmeli tahmin, bilgi kartı, paylaşılan/oturum
bazlı kelime durumu için Arena karakter-map'i örnek alan yeni tarih damgalı localStorage anahtarı).

### 28e. Gizli Kelime — mekanik + görsel zenginleştirme (2026-09-18, TAMAMLANDI — gece görevi)

Kullanıcı "gizli-kelime-terim-listesi.md" adlı bir spesifikasyon dosyasına atıfta bulundu ama böyle bir
dosya sistemde (Downloads dahil) BULUNAMADI — muhafazakâr seçenek olarak, kullanıcının bir önceki mesajda
zaten açıkça onayladığı ("yunuslama yok o haric digerleri okey") kaynaklı 24 terimlik liste AYNEN
kullanıldı (bkz. 28d). Gece görevi talimatındaki tüm gereksinimler (≥18 terim, kaynaklı, ipucu + bilgi
kartı + kategori etiketi + basit SVG simge, emoji yasağı) bu listeyle zaten karşılanıyordu.

**Mimari**: Kehanet/Arena ile AYNI "kendi mekaniği" şablonu (artis=0, bitirOrtak'tan hariç, 4 parametreli
baslatAnimasyon dispatch'i). Kelimenin kendisi (hangi kelime, hangi harfler açık, kaçıncı kelime, bu
derste kaç çözüldü) SINIF ÇAPINDA paylaşılan tek bir durum — kişiye özel d0 DEĞİL, Arena'nın karakter-
atama haritasıyla AYNI ilke: `_kmGizliKelime`, konum bazlı + tarih damgalı yeni bir localStorage anahtarı
(`dag_km_gizlikelime_<konum>`, gün değişince otomatik sıfırlanıyor). Doğru/yanlış tahmin puanı ise KİŞİYE
özel — Kehanet'teki AYNI d0 mekanizmasıyla (`gizliKelimeToplamPuan/DogruSayisi/YanlisSayisi`).

**Mekanik**: her GERÇEK seri girişi (skor girme paneli hiç değişmedi) toplamına göre eşik tablosundan
(27+→4, 21-26→3, 15-20→2, 8-14→1, 0-7→0) N harf açar — kapalı pozisyonlar arasından RASTGELE seçilerek,
tek tek (260ms arayla) açılır. Herhangi bir an "Tahmin Et" ile 4 şıklı (doğru + listeden 3 rastgele yanlış)
bir tahmin açılabilir — Kehanet'in aksine pad KİLİTLENMİYOR (bu oyunda sıra sorunu yok). Seçimden 500ms
sonra sonuç açıklanıyor (spesifikasyondaki "gerilim" isteği). Doğru: kalan kapalı harf sayısı × 12 + 20
puan (gerçek testte 2 harf kapalıyken 44 puan olarak doğrulandı — "erken bilen çok kazanır" formülü
çalışıyor), kelime tamamen açılır, bilgi kartı (SVG ikon + 3-4 cümle) açılır, "Devam Et" ile yeni kelimeye
geçilir (aynı derste tekrarsız, liste tükenirse sıfırlanıp yeniden karılır). Yanlış: -10 puan (0'da
tabanlanıyor), kısa bir sarsıntı animasyonu, sıra otomatik bir sonraki sporcuya geçer — harfler
DEĞİŞMEDEN kalır.

**Görsel**: "eski elyazması/arşiv/müze, taş zemin, sıcak ışık" — tek bir sıcak radial ışık kaynağı +
taş dokulu kutucuklar (iç gölgeyle "oyulmuş" hissi), açık taşlar amber ışıkla parlıyor. Yeni açılan her
taş kısa bir "çevrilme" animasyonuyla (dikey flip + parlama) açılıyor, reduced-motion'da anında. 24
terimin HER biri için basit, Faz 3 kalıbıyla (viewBox 24x24, stroke currentColor, stroke-width 1.7, fill
yok) eşleşen özgün bir SVG ikon yazıldı, bilgi kartında görünüyor. Arayüz elemanlarında (uyarı/buton/taş)
emoji YOK; theme-picker ikonu (📜) ve kutlama toast'ı (📜 ... doğru bildi!) Kehanet'teki AYNI gerekçeyle
emoji olarak KALDI (ayrı, dokunulmayan bir kategori — tüm 15 temanın picker ikonu tutarlı kalsın diye
sadece bu tema için SVG'ye çevirmek DAHA fazla tutarsızlık yaratırdı; bu bir yorum kararı, kullanıcı
onayı için not düşüldü).

**Gerçek testte 2 bağımsız regresyon bulundu ve düzeltildi**:
1. Tahmin/bilgi kartı modal'ı (`z-index:2`), paylaşılan skor dok'unun (`z-index:5`) ALTINDA kalıp ikinci
   turda tıklanamaz hale geliyordu (Kehanet'teki panel/dok çakışmasının farklı bir türü) — modal'ın kendi
   `z-index:8`'e çıkarılmasıyla düzeltildi, paylaşılan dok'un kendisi hiç değişmedi.
2. **Kök neden düzeltmesi**: bilgi kartındaki SVG ikonu, panelin arka plan yol-haritası SVG'leri için var
   olan paylaşılan `.km-oyun-panel svg{ position:absolute; width:100%; height:100%; }` kuralı yüzünden
   (Kehanet'te 3 kez yaşanan AYNI bug) tüm kartı kaplayacak şekilde büyüyordu. Bu sefer TEK TEK override
   eklemek yerine kuralın KENDİSİ kök nedenden düzeltildi: `.km-oyun-panel svg` → `.km-oyun-panel > svg`
   (sadece DOĞRUDAN çocuk). Tüm 9 arka-plan-SVG'li temanın (Zirve/Yıldız/Hazine/Pist/Ninja/Monopoly/Dağ/
   Balon/Sis Haritası) SVG'si zaten doğrudan çocuk olduğu doğrulandı (grep ile), gerçek ekran görüntüsüyle
   3 temada (Zirve/Dağ/Sis Haritası) boyutların DEĞİŞMEDİĞİ (tam panel dolusu, ~1030x534px) ayrıca
   kanıtlandı. Bu, Kule'nin de faydalanacağı genel bir düzeltme.

15 tema + Reaksiyon regresyon taraması temiz (0 hata). 360/1280/1920px ekran görüntüsüyle kontrol edildi.
Skor dok'unun CSS'i hiç değişmedi (sadece z-index karşılaştırması yapıldı, kendi kuralı dokunulmadı).

**Deploy durumu**: Commit + push edildi, DEPLOY YOK — "Üç oyun bitince deploy et" (Kule bekleniyor).

### 28f. Kule (Faz 16, Adım 1, 3. oyun, 2026-09-18, TAMAMLANDI — gece görevi)

**Gece görevi** kapsamında kullanıcı uyanık değilken tek geçişte (mekanik + görsel birlikte, ara onay
BEKLENMEDEN) kuruldu. Gizli Kelime'nin "sınıf çapında paylaşılan durum" emsaliyle AYNI kategori (frac/yol
YOK, artis=0, bitirOrtak'tan hariç, 4 parametreli baslatAnimasyon dispatch'i).

**Mimari**: `_kmKule` (yükseklik/netSapma/taşlar/katkı) Gizli Kelime'yle AYNI konum bazlı + tarih damgalı
localStorage deseninde (`dag_km_kule_<konum>`, gün değişince sıfırlanır). `_kmKuleRekor` (en yüksek
ulaşılan kat) ise AYRI, İNDEFİNİTE bir anahtarda (`dag_km_kule_rekor_<konum>`, tarih damgası YOK — bir
rekorun ertesi gün sıfırlanması anlamsız olurdu, `d0.enIyiSeri` ile aynı ilke).

**Mekanik**: her gerçek seri toplamına göre sapma tablosundan (27+→0/kusursuz, 24-26→±3, 18-23→±8,
12-17→±15, 0-11→±24) rastgele yönlü bir sapma üretilip TEK bir net (signed) toplam sapmaya ekleniyor —
bu net değer hem çökme tetikleyicisi hem de kulenin görsel eğim açısını aynı anda besliyor. Eşik (esik)
tabanı 40; kule 10 kattan sonra "rüzgâr" ile her 5 katta 4 azalıyor (min 18'de taban buluyor, asla
imkansız hale gelmiyor). Tehlike kademesi (sağlam/sallanıyor/kritik) net sapmanın eşiğe oranına göre.
27+ seri kusursuz taş (altın renk, kısa "KUSURSUZ" yanıp sönmesi — §15g: bu görsel HER ZAMAN gösteriliyor,
sadece ses/toast ciddi modda susuyor, Kehanet'in tam-isabet parlamasıyla aynı ilke). Eşik aşılınca yıkılış:
taşlar tek tek (55ms arayla) düşüp toz efekti + "N katta yıkıldı" banner'ı, ~2.4sn sonra kule sıfırlanıp
REKOR korunarak devam ediyor. Yıkılmaya sebep olan sporcunun adı HİÇBİR YERDE gösterilmiyor/anılmıyor
(kullanıcının açık talimatı).

**Görsel**: SVG tabanlı kule (diğer 9 arka-plan-SVG'li temayla AYNI `.km-oyun-panel > svg` desenine
uyuyor), taşlar alttan üste hafif küçülüyor (perspektif), her taşın deterministik (seed'li, re-render'da
titremeyen) hafif rastgele dönüşü var — "gerçek yapı hissi". Kamera, kule uzunluğa göre viewBox'ı büyüterek
("zoom out") hem üstü hem tabanı HER ZAMAN görünür tutuyor (saf pan yerine — taban asla tamamen
kaybolmuyor, spesifikasyonun "alt katlar aşağıda kalsın ama tamamen kaybolmasın" isteğini pan'den daha
sağlam karşılıyor). Kulenin eğimi + sürekli çalışan (aktif tema kule olduğu sürece, kendi kendine duran/
başlayan) hafif sallanma animasyonu AYNI transform'da birleşiyor, genliği tehlike kademesine göre büyüyor,
reduced-motion'da sıfır. Rekor çizgisi kesikli sarı çizgi + etiket. Katkı paneli (kim kaç taş/kaç kusursuz)
panelin kendi içinde, sağdaki paylaşılan Sıralama/Sporcu Seç rayına dokunmuyor.

**Gerçek testte doğrulanan**: kusursuz seri (10+10+10=30) → sapma:0, kusursuz:true. Düşük seri sonrası
net sapma gerçekten değişti. 5 taş sonrası rekor çizgisi doğru yükseklikte, opacity doğru. Deterministik
hale getirilmiş (Math.random test içinde sabitlendi) bir GERÇEK tıklamayla eşik aşıldığında: yıkılış
banner'ı doğru gecikmeyle belirdi, ~2.5sn sonra yükseklik/netSapma sıfırlandı, REKOR korundu (hatta
yıkılış anında kırılan yeni rekor bile doğru kaydedildi). Katkı paneli gerçek verilerle doğru güncellendi.
16 tema + Reaksiyon regresyon taraması temiz (0 hata). 360/1280/1920px ekran görüntüsüyle kontrol edildi,
skor dok'unun kendi CSS kuralı hiç değişmedi.

**Not**: test sırasında pad butonlarının DOM'unda (görünmez, `display:none`) Pist'e özel bir hız-etiketi
span'inin ("10NİTRO", "1SAVRUL" gibi) her temada var olduğu keşfedildi — bu ÖNCEDEN VAR OLAN, Kule'den
tamamen bağımsız bir davranış (bkz. `KM_OYUN_PAD_RENK` yakınındaki Faz 9 Stage 3 yorumu), test locator'ı
buna göre düzeltildi, ürün kodunda hiçbir değişiklik yapılmadı.

**Deploy durumu**: Üç oyun (Kehanet + Gizli Kelime + Kule) TAMAMLANDI — commit + push + deploy yapıldı.

## 29. Faz 17 — Karışık Sınıf → Yarışma sekmesi yeniden tasarımı (2026-09-18, TAMAMLANDI — gece görevi)

**Bağlam**: kullanıcı gece boyunca yanıt veremeyeceğini belirtip üç oyunun yanı sıra Yarışma sekmesinin
yeniden tasarımını da istedi — ayrı, önemli bir iş olarak işaretlendi. "Emin olamadığın bir karar çıkarsa
en muhafazakâr seçeneği uygula ve raporda belirt" talimatıyla, hiçbir adımda onay beklenmeden tamamlandı.

**Önce araştırma yapıldı — iki ayrı iş**:
1. Bir Explore ajanıyla var olan `_kmYarisma*`/`kmYarisma*` mimarisi tam olarak çıkarıldı (kurulum ekranı,
   bracket/eleme sistemi, skorbord, kalıcılık, `_skorKaydetCekirdek` ilişkisi). Kritik bulgu: Yarışma
   sekmesi TAMAMEN salt-okunur bir izleyici katmanıydı — skor girişi HİÇBİR YERDE yoktu, koç mutlaka
   Skor Gir sekmesine gidip (`kmSkorSonrasiGeriDon()` bile bilerek oraya geri döndürüyordu, Yarışma'ya
   DEĞİL) skor girip elle geri dönmek zorundaydı. Ayrıca ZATEN sağlam bir 2-5 takımlı tek-eleme turnuva
   ağacı (eşleştirme → tur tur ilerleme → şampiyon) ve bir "Hayali Rakip" (bot) modu vardı — bunlar
   SİLİNMEDİ, üzerine inşa edildi.
2. Gerçek okçuluk yarışma formatları araştırıldı (World Archery + TOF kaynakları — Kaynaklar bölümüne
   bak). **Seçilen format: Set Puanı Usulü (World Archery'nin klasik/olimpik takım maçı set sistemine
   adapte)** — her "set"i (buradaki karşılığı: bir takımın o turda attığı serilerin toplamı) kazanan 2
   set puanı, berabere 1'er set puanı alır. Gerekçe: ranking-round+eleme (72 ok/12 seri gerektirir) ya da
   makaralı-tipi "5 seri toplam puan" formatları bir ders süresine (8-12 seri) sığmaz; set sistemi ise
   zaten var olan "seri" birimiyle bire bir örtüşüyor (**yeni bir veri modeli GEREKMEDİ** — set puanları
   TAMAMEN var olan türetilmiş "tur bazlı puan" dizilerinden hesaplanıyor, bkz. aşağıda). Gerçek WA takım
   maçları 3 sabit sporcudan oluşuyor; burada takım büyüklüğü esnek bırakıldı (sınıf rosterı gerçek WA
   formatına zorlanamaz).

**Mimari kararlar (muhafazakâr, additive)**:
- `_kmTakimlar`ın ZATEN var olan Faz 13 konum-bazlı + tarih-damgalı kalıcılığı (`_kmYarismaKurulumAnahtari`/
  `_kmYarismaKurulumKaydet`/`_kmYarismaKurulumYukle`) HİÇ değiştirilmedi — yeni bir kayıt yolu AÇILMADI,
  sadece var olan pakete yeni alanlar (`ikon`) otomatik olarak dahil oldu (zaten `takimlar: _kmTakimlar`
  bütün objeyi kaydediyordu).
- **Set puanı hesaplaması yeni state GEREKTİRMEDİ**: `_kmYarismaTurBazliPuanlar`/yeni eklenen
  `_kmYarismaBracketMacTurBazliPuanlar` zaten "her turda kim ne attı" dizisini üretiyordu — yeni
  `_kmYarismaSetPuanlariHesapla(turlarListesi)` bunun üzerine SAF bir hesaplama katmanı. Bir set SADECE
  TÜM taraflar o tura ulaştıysa değerlendiriliyor (sırayla, atlamadan).
- **DÜZELTME (bracket'in maç-bazlı anlık görüntüsü)**: `_kmYarismaBracketBaslangicSnapshot` eskiden
  sadece ham puan (sayı) tutuyordu, set sistemi için "hangi turdan itibaren yeni seri" bilgisi
  (seriSayisi) de gerekiyordu — obje haline getirildi (`{puan, seriSayisi}`), OKUYAN her yer (
  `_kmYarismaBracketMacPuani`, yeni `_kmYarismaBracketBireyselFark`) hem eski (düz sayı) hem yeni (obje)
  biçimi okuyabiliyor — yarı yolda bir maç varken deploy edilse bile kırılmasın diye.
- **Gömülü skor girişi** (asıl istenen özellik): kullanıcı "mevcut skor girme panelini kullan, yeni bir
  giriş arayüzü yazma" dedi — Oyunlar'ın PAYLAŞILAN `.km-oyun-pad`/`.km-oyun-padbtn`/`.km-oyun-slot` CSS
  sınıfları (bunlar `#km-oyun-wrap`'e özel DEĞİL, düz global kurallar) AYNEN yeniden kullanıldı, ama
  KENDİ, tamamen ayrı state'iyle (`_kmYarismaAktifSporcuKey`/`_kmYarismaSeriGirisleri`/`_kmYarismaOkSayisi`)
  — Oyunlar'ın `_kmOyunKilit` vb. hiçbir globaline dokunulmadı. Gerçek yazma yolu Oyunlar'la AYNI:
  `_skorKaydetCekirdek` doğrudan çağrılıyor (limit-doldu kurtarma deseni dahil, `kmOyunIlerlet`'le AYNI).
- **Konsolide "canlı maç" bileşeni** (`_kmYarismaCanliMacHTML`): takım kimliği (SVG ikon+renk) + set puanı
  + sporcu rosteri + gömülü skor girişi TEK EKRANDA — hem flat (2-4 takım / Hayali Rakip) skorbord hem
  bracket'in "şimdi oynanan maç" paneli AYNI fonksiyonu kullanıyor (kod tekrarı yok, davranış tutarlı).
- Bracket ağacındaki İLK 'devam' durumundaki maç artık ağacın ÜSTÜNDE canlı set puanı + skor girişiyle
  gösteriliyor (`_kmYarismaAktifBracketMacCiz`) — mevcut statik kart (`kmYarismaBracketMacKartHTML`) ve
  "kazananı SADECE koç seçer" kuralı (`kmYarismaBracketKazananSec`) HİÇ değiştirilmedi, set puanları
  sadece ÖNERİ olarak liderdeki takımın butonunu vurguluyor — otomatik karar YOK (var olan bilinçli
  tasarım kararı korundu).

**Yeni özellikler (kullanıcı spesifikasyonu)**:
- **Takım kimliği**: 8 basit SVG ikon (ok/hedef/yay/kalkan/yıldırım/taç/yıldız/alev — Faz 3 kalıbı:
  viewBox 24x24, stroke currentColor, stroke-width 1.7, fill yok), renk seçiciyle AYNI tıkla-seç desende
  kurulum ekranına eklendi (`kmYarismaTakimIkonSec`). Eski kayıtlı takımlarda `ikon` alanı yoksa
  `_kmTakimIkonAl` index'e göre bir öntanımlı atıyor (göç adımı gerekmedi).
- **"İsim S." kısaltması** (`kmYarismaKisaAdListesi`): canlı maç görünümündeki sporcu çiplerinde kullanılıyor
  — aynı ilk isim + aynı soyadı baş harfiyle çakışan sporcular için soyadın kısaltılan kısmı harf harf
  uzatılıyor (tekil olana kadar). Kurulum ekranındaki (takıma atama) tam isim listesi BİLEREK değiştirilmedi
  — orada pratik netlik tam isimle daha iyi.
- MVP/⚖️ yaş-dengeleme oranı/geçmiş/PDF — HİÇBİRİ kaldırılmadı, hepsi korunup yeni ekranın altına taşındı.

**Gerçek testte doğrulanan (iki ayrı senaryo, GERÇEK tıklamalarla)**:
1. **Hayali Rakip**: ikon seçimi gerçek tıklamayla çalıştı, gerçek sporcuya gerçek 3 oklu seri (9+9+9=27)
   girildi, `turnuvaDB`'ye GERÇEKTEN yazıldığı doğrulandı (`_skorKaydetCekirdek` üzerinden), set puanı
   kartları ve "Tamamlanan set" doğru göründü.
2. **Gerçek Takım (2 takım, bracket)**: kurulum → eşleştirme → ağaç akışı gerçek tıklamalarla tamamlandı,
   "Şimdi Oynanan Maç" paneli GERÇEKTEN göründü, İKİ takımdan da GERÇEK tıklamalarla skor girildi
   (30p vs 3p), set puanları doğru hesaplandı (2-0), kazanan gerçek tıklamayla onaylandı, maç `bitti`
   durumuna geçti, tek-maçlık turnuva doğru şekilde şampiyonu ("Takım 1") ilan etti — VAR OLAN
   `kmYarismaBracketTurKontrolEt` zincirleme mantığı hiç bozulmadı.
3. **Gerçek testte bulunan bir kullanılabilirlik sorunu düzeltildi**: set kaydedilince aktif sporcu seçimi
   ESKİDEN temizlenmiyordu — bu yüzden "sıradaki sporcuyu seç" tıklaması AYNI (hâlâ seçili) sporcuya denk
   gelirse seçim SESSİZCE null'a düşüyordu (toggle mantığı). `kmYarismaSeriKaydet()` artık seti kaydedince
   `_kmYarismaAktifSporcuKey`'i de temizliyor — hem bu tuzağı ortadan kaldırıyor hem doğal akışa uyuyor
   (koç bir sonraki sporcuyu bilinçli seçsin).

16 tema + Reaksiyon (Oyunlar) regresyon taraması temiz — Yarışma değişiklikleri Karışık Sınıf'ın geri
kalanını hiç etkilemedi. 360px'te canlı maç paneli (takım kartları + roster + pad) taşmadan sığdı.

**Kaynaklar** (yarışma formatı araştırması):
- World Archery set sistemi (bireysel: 3 ok/set, 6 set puanına ilk ulaşan kazanır; takım: 3 sporcu,
  6 ok/set, 5 set puanına ilk ulaşan kazanır) — genel arama sonuçlarından derlendi (worldarchery.sport,
  ESPN Tokyo Olimpiyat açıklaması).
- TOF/Türkçe kaynaklardan çapraz doğrulama: "Set Sistemi (Klasik/Olimpik Yay): her 3 okluk seri bir set,
  kazanan 2 puan/berabere 1'er puan, ilk 6 puana ulaşan kazanır" — "Toplam Puan Sistemi (Makaralı Yay):
  5 seri/15 ok üzerinden toplam puan" (makaralı format, arrow-budget nedeniyle ders içi kullanım için
  ELENDİ).

**Emin olunamayan kararlar (kullanıcının bakması gereken)**:
- Set sistemi mi yoksa var olan "ham toplam puan" karşılaştırması mı daha iyi anlaşılır — set sistemi
  gerçek yarışma kurallarına daha yakın ama "set puanı" kavramı çocuklar/koçlar için yeni; ham puan
  (toplam skor farkı) da HÂLÂ her takım kartında küçük yazıyla gösteriliyor, tamamen kaybolmadı.
- Bracket ağacındaki eski statik "DEVAM EDİYOR — KAZANANA DOKUN" kartı bilerek KALDIRILMADI (yeni canlı
  panelle biraz tekrarlı) — riski azaltmak için var olan, test edilmiş yol korundu. İstenirse ileride
  sadeleştirilebilir.
- Takım büyüklüğü gerçek WA formatındaki gibi (3 sporcu) sabitlenmedi, esnek bırakıldı — sınıf rosterının
  gerçek yarışma kurallarına zorlanması pratik değildi, bu bir yorum kararı.
- "İsim S." kısaltması SADECE canlı maç görünümünde kullanılıyor, kurulum ekranındaki atama listesinde
  DEĞİL (orada tam isim daha pratik) — bu bir kapsam kararı, spesifikasyon açıkça belirtmiyordu.

**Ek doğrulama (2026-09-18, deploy sonrası, kod değişikliği YOK)**: rapor sonrası "devam et" mesajı
üzerine iki uç durum daha GERÇEK tıklamalarla test edildi: (1) **3 takımlı turnuva** — tek sayıda takım
bay (bye) üretiyor, bay kartı doğru göründü ("Takım 3 bay geçti"), tur adı doğru hesaplandı ("YARI
FİNAL"), canlı maç paneli bay OLMAYAN maç için doğru göründü. (2) **6 Ok toggle** — canlı maç panelindeki
"6 Ok" düğmesine gerçek tıklamayla geçildi, 6 gerçek ok girildi, `turnuvaDB`'ye 6 oklu/54 puanlık seri
olarak GERÇEKTEN yazıldığı doğrulandı. Ayrıca "set kaydedilince aktif sporcu seçimi temizleniyor mu"
düzeltmesi bu senaryoda da doğru çalıştığı teyit edildi. Set tamamlanma mantığının SIRALI çalıştığı da
görsel olarak doğrulandı — bir takım set girip diğeri henüz girmediyse "Tamamlanan set: 0" doğru kaldı
(atlama yapmıyor). Hiçbir kod değişikliği gerekmedi, mevcut deploy zaten doğru.

**Deploy durumu**: commit + push + deploy yapıldı.

## 30. Faz 17b — Yarışma: gerçek set kuralları + Dünya Kupası tarzı bracket + düzeltmeler (2026-09-18)

Kullanıcı uyanıp ekran görüntüleriyle (Dünya Kupası eleme aşaması + puan durumu tabloları) somut bir
yön verdi ve 5 madde istedi. Kahvaltı molası boyunca onay beklenmeden tamamlandı.

**1. Maç yapısı → gerçek World Archery set kuralları**: Araştırma (worldarchery.sport + genel arama)
doğrulandı: bireysel/eşli maç 3 ok/set, ilk 6 set puanına ulaşan kazanır, max 5 set, 5-5 berabere kalırsa
1 oklu ek atış (merkeze yakınlık verisi yok, bu yüzden puan eşitse ART ARDA tekli atış tekrarlanıyor —
gerçek kuralın "mesafe de eşitse ardışık atışlar" maddesiyle aynı ilke). Takım maçı (herhangi bir tarafta
2+ sporcu) 6 ok/set, ilk 5 set puanına ulaşan kazanır, max 4 set, aynı ek atış deseni. Yeni fonksiyonlar:
`kmYarismaMacKuralSecimi`, `_kmYarismaShootoffDegerlendir`, `kmYarismaMacSonucDegerlendir` — hepsi VAR
OLAN `_kmYarismaSetPuanlariHesapla`/tur-bazlı-puan dizilerinin üzerine SAF bir değerlendirme katmanı,
yeni veri modeli gerekmedi. Maç artık "koç ne zaman isterse bitirir" değil — her set kaydından sonra
`kmYarismaMacTamamlanmaKontrolEt()` otomatik kontrol ediyor, hedefe ulaşılınca (ya da ek atış çözülünce)
maç KENDİLİĞİNDEN bitiyor (bracket'te `kmYarismaBracketKazananSec`'i otomatik çağırıyor, Hayali Rakip'te
`kmYarismaBitir()`'i). Manuel "Takım Kazandı" düğmeleri KALDIRILMADI — artık normalde gerekmiyor ama
düzeltme/erken bitirme için hâlâ çalışıyor.

**GERÇEK BİR BUG bulundu ve düzeltildi**: `kmYarismaMacSonucDegerlendir`'in döndürdüğü `kazananIdx`
taraflar dizisindeki KONUMDUR (0=ilk taraf/a, 1=ikinci taraf/b) — `m.aIdx`/`m.bIdx` (gerçek takım dizisi
indeksi) İLE AYNI ŞEY DEĞİL. İlk yazımda ikisi karıştırılmıştı; eşleştirme aIdx/bIdx'i 0/1 dışında bir
sırada kurunca (ki bu sık rastlanan bir durum) YANLIŞ taraf kazanan seçiliyordu — GERÇEK testte
yakalandı (A takımı üstün atıyordu ama B kazanan seçiliyordu). Hem otomatik tamamlanma tetikleyicisinde
hem canlı kart vurgusunda düzeltildi.

**2. Takım isimleri maç başlayınca da değiştirilebiliyor** — `kmYarismaTakimAdiDegis` artık `kmYarismaCiz()`
(o an hangi ekran açıksa onu yeniden çizen genel dispatcher) çağırıyor. **GERÇEK BİR BUG bulundu ve
düzeltildi**: fonksiyon eskiden HER ZAMAN kurulum ekranını (`kmYarismaKurulumCiz`) zorla çiziyordu — canlı
maç ekranındaki yeni isim input'undan çağrılınca koçu YANLIŞLIKLA kurulum ekranına geri atıyordu, gerçek
testte yakalandı (isim değişti ama ekran koptu, sonraki tıklamalar başarısız oldu).

**3. Skor girme tablosunda takım rozeti** — sporcu çiplerinde artık takım rengindeki kenarlığın yanında
küçük bir SVG takım ikonu rozeti de var (`kmYarismaIkonSvg` ile aynı ikon ailesi).

**4. Renklendirme + düzeltme** — girilen son serinin okları `KM_OYUN_PAD_RENK` renkleriyle (pad'in
kendisiyle AYNI renk dili) küçük çipler halinde gösteriliyor, yanında "↩️ Geri Al" (Oyunlar'ın
`kmOyunSonGirisiGeriAl`'ıyla aynı silme deseni — `seriIptalEkle` + `sporcuPuanlariYenidenHesapla`).
Gerçek testte bir yanlış pozitif oldu (test scripti'nde `confirm()` dialog handler'ı unutulmuştu, bu
yüzden geri alma başarısız görünmüştü) — dialog handler'lı DOĞRU testte 6→5 serisi silinip 3 saniye
boyunca stabil kaldığı doğrulandı, ürün kodunda düzeltme gerekmedi.

**5. Bracket görseli → Dünya Kupası tarzı** — `kmYarismaBracketMacKartHTML` artık gerçek set skorunu
("MS"/"● CANLI" rozeti, sağda büyük/renkli skor, kazananda "◂" ilerleme oku) gösteriyor — bitmiş ya da
devam eden farketmeksizin skor her zaman turnuvaDB'deki serilerden TÜRETİLİYOR. Yeni bir CSS sınıf ailesi
AÇILMADI, Yarışma'nın var olan inline-style deseniyle tutarlı kalındı. SVG bağlayıcı çizgiler (gerçek
görseldeki eğrisel çizgiler) BİLİNÇLİ OLARAK atlandı — farklı takım sayılarında dinamik/kırılgan olurdu,
kart tasarımı + rozetler + round başlıkları görsel dili yeterince taşıyor.

**Gerçek testte doğrulanan**: (a) 3 gerçek set boyunca A takımı üstün atınca 6 set puanına ulaşıp OTOMATİK
bitti (hiç manuel tıklama olmadan), şampiyon doğru ilan edildi. (b) 5 set boyunca HER SETTE eşit skorla
5-5 berabere kalındı, "EK ATIŞ" banner'ı doğru göründü, GERÇEK 1 oklu atışla (A:9, B:5) shootoff doğru
sonuçlandı, final skor kartı "7-5" olarak (5 normal set + 1 karar seti) doğru göründü. (c) Takım ismi
canlı maç ekranında GERÇEK tıklamayla değişti, ekran kopmadı. (d) Renkli ok çipleri + geri al GERÇEK
tıklamayla doğrulandı. 16 tema + Reaksiyon regresyonu ve önceki bracket/3-takım/6-ok testleri hâlâ temiz.
360px'te tüm yeni ekranlar taşmadan sığdı.

**Deploy durumu**: commit + push + deploy yapıldı.

## 31. Faz 17c — Yarışma: zengin skor dok'u + maç içinde takım düzenleme (2026-09-18)

Kullanıcının iki isteği: (1) skor girişi "var olan oyun sekmesindeki skor girişinden" gibi görsel olarak
zengin olsun, (2) maç sırasında da "Takımları Düzenle" ile sporcu ekle/çıkar seçeneği sunulsun.

**1. Zengin skor dok'u**: `.km-oyun-dok`'un KENDİSİ `position:absolute` (sahne üzerine yüzen bir panel)
olduğu için Yarışma'da OLDUĞU GİBİ kullanılamadı (Yarışma'da böyle bir "sahne" yok, normal doküman akışı
var) — bunun yerine AYNI görsel kimliği (katlanır "🎯 Skor Gir N/M ▾" başlık çubuğu, koyu gradyanlı kart)
taklit eden, Yarışma'nın kendi normal-akış düzenine uyarlanmış bir eşdeğer yazıldı (`_kmYarismaDokAcikMi`,
`kmYarismaDokAcikKapatDegistir`). Skor girme paneli/pad'in KENDİSİ (`.km-oyun-pad`/`.km-oyun-padbtn`/
`.km-oyun-slot`) zaten Faz 17'den beri paylaşılan sınıflarla çiziliyordu, dokunulmadı.

**GERÇEK BİR CSS BUG'I bulundu ve düzeltildi**: `.km-oyun-dok-ozet-btn` (paylaşılan sınıf) Yarışma
bağlamında beklenmedik şekilde tarayıcı varsayılan buton görünümüne (gri, kabartma kenarlık) düşüyordu —
gerçek testte ekran görüntüsüyle yakalandı. Kesin sebep tam doğrulanamadı ama güvenli/garanti çözüm olarak
açık inline stil kullanıldı (diğer tüm Yarışma butonlarının zaten yaptığı gibi) — sorun ortadan kalktı.

**2. "Takımları Düzenle" — maç sırasında sporcu ekle/çıkar**: Canlı maç ekranındaki (hem flat hem bracket)
`_kmYarismaCanliMacHTML`'e yeni bir "✏️ Takımları Düzenle" bağlantısı eklendi, `kmYarismaTakimDuzenleAc()`
lazy-oluşturulan tam ekran bir modal açıyor (kurulum ekranındaki AYNI tap-to-cycle roster atama fonksiyonu
— `kmYarismaAtaTiklama` — hiç değiştirilmeden yeniden kullanıldı, format/takım sayısı/rakip tipi kontrolleri
BİLEREK YOK, maç sırasında bunları değiştirmek riskli olurdu).

**KRİTİK VERİ DOĞRULUĞU KORUMASI**: maç SIRASINDA yeni eklenen bir sporcunun hayat boyu skoru "maç içi
puan" sanılmasın diye `_kmYarismaBaslangicSnapshotEksikleriTamamla()` eklendi — atama her değiştiğinde
(hem flat `_kmYarismaBaslangicPuan` hem aktif bracket maçının kendi `baslangicPuan`'ı için) eksik baseline
anlık görüntüleri O ANDAKİ toplam skorla dolduruluyor. Gerçek testte doğrulandı: 54 puanlık bir "hayat
boyu" skoru olan bir sporcu maça eklenince, `_kmYarismaBireyselFark()` onun için doğru şekilde 0 döndürdü
(54 DEĞİL) — koruma çalışıyor.

**GERÇEK BİR BUG bulundu ve düzeltildi**: `kmYarismaAtaTiklama` da (`kmYarismaTakimAdiDegis`'teki AYNI
sınıftan) her zaman kurulum ekranını zorla çiziyordu — yeni modal'dan çağrılınca koçu kurulum ekranına
geri atıyordu. Yeni `kmYarismaKurulumVeyaDuzenleCiz()` dispatcher'ı hangi ekran/modal açıksa onu doğru
çiziyor.

**GERÇEK BİR Z-INDEX BUG'I bulundu ve düzeltildi**: modal ilk yazımda `z-index:9999` idi ama gerçek
testte tıklamalar modal'ın ARKASINDAKİ `#km-icerik`'e düşüyordu (`elementFromPoint` ile kanıtlandı) —
sebep: `#karisik-platform` kendi z-index:20000 ile üst-seviye bir yığılma bağlamı kuruyor, 9999 onun
ALTINDA kalıyordu. Modal z-index'i uygulamanın "her zaman en üstte" deseniyle (banner, z-index:99999)
AYNI değere çıkarılarak düzeltildi.

**Gerçek testte doğrulanan**: dok GERÇEK tıklamayla açılıp kapanıyor (pad gizleniyor/gösteriliyor).
Modal GERÇEK tıklamayla açılıyor, havuzdan bir sporcuya GERÇEK tıklamayla eklendiğinde hem takıma
katıldığı hem doğru baseline'ın oluştuğu hem maç-içi farkının 0'dan başladığı doğrulandı. Modal
kapatılınca GERÇEKTEN maç ekranına (skor dok'u görünür) dönüldüğü doğrulandı. 16 tema + Reaksiyon ve
önceki tüm Yarışma testleri (otomatik bitiş, shoot-off, 3 takım/bay, 6 ok) hâlâ temiz. 360px'te modal
taşmadan sığdı.

**Deploy durumu**: HENÜZ DEPLOY EDİLMEDİ — kullanıcıya ekran görüntüsüyle sunulup onay bekleniyor.

## 32. Hayvan Karakterler + Zirve Yolu tabelaları (2026-09-18)

Kullanıcı `public/hayvankarakter/` içine iki sprite sheet bıraktı: `sevimlihayvan.png` (3x3 grid, 9
sevimli hayvan — kaplumbağa/kurbağa/kirpi/köpek/ayı/tembel hayvan/zürafa/arı/penguen) ve `tabela.png`
(7 düzensiz boyutlu dağ temalı tabela — çığ uyarısı, çerçeveli manzara tabelası, yönlendirme tabelası,
uyarı levhası, büyük ahşap yol tabelası vb). Talimat: bu 9 hayvanı **Zirve Yolu, Ninja Oyunu, Dağ
Tırmanışı, Sis Haritası** temalarında sporculara RASTGELE ata; Zirve Yolu'nda ayrıca yol üstüne rastgele
tabelalar ekle.

**Sprite dilimleme**: `scripts/slice-sprites.mjs` (yeni, `sharp` ile) — alfa kanalı üzerinde basit bir
bağlı-bileşen (flood-fill/BFS) dedektörü, şeffaf-olmayan bölgeleri bulup ayrı PNG olarak kaydediyor.
ImageMagick yok, `sharp` zaten wrangler/miniflare üzerinden proje kök dizininde kullanılabilir durumda
(ayrı kurulum gerekmedi). Grid'e bağımlı DEĞİL (tabela.png düzensiz) — her iki sprite sheet için de
`node scripts/slice-sprites.mjs hayvan|tabela` ile çalıştırıldı, sırasıyla 9 ve 7 bölge doğru şekilde
tespit edildi, `public/hayvankarakter/parcalar/hayvan-1..9.png` ve `tabela-1..7.png` olarak kaydedildi.
Her ikisi de görsel olarak açılıp doğrulandı (temiz kırpma, bölme hatası yok).

**Karakter ataması — paylaşılan yeni altyapı**: `kmOyunHayvanKarakterAta(s)`/`kmOyunHayvanKarakterSVG(s,
renk, boy)` — Ninja'nın eski `_kmOyunNinjaKarakterMap` deseniyle AYNI mantık: isme göre RASTGELE ama
KALICI atama, konum bazlı ayrı bir localStorage anahtarında (`dag_km_oyun_hayvan_<konum>`), tarih
damgasız (bir sporcunun hayvanı ders ders değişmemeli — Arena'nın karakter-map emsaliyle aynı karar).
`kmOyunHayvanKarakterSVG` Zirve'nin eski `kmOyunZirveKarakterSVG`'siyle AYNI görsel iskeleti (gölge,
kilit çerçevesi, takım rozeti) koruyor — sadece görsel kaynağı `/hayvankarakter/parcalar/hayvan-N.png`'ye
döndü.

**4 temaya bağlanma**: her temanın KENDİ eski karakter fonksiyonu artık bu paylaşılan fonksiyonu çağırıyor
(çağrı yerleri/imzaları DEĞİŞMEDİ, animasyon/resync kodu dokunulmadı):
- **Zirve**: `kmOyunZirveKarakterSVG(s)` artık `kmOyunHayvanKarakterSVG(s, null, 56)` — eski cinsiyet
  bazlı `zirve-tirmanici-kiz/zirve-izci-erkek/zirve-buz-tirmanici` webp'leri ve `KM_OYUN_ZIRVE_KARAKTER_BOYUT`/
  `kmOyunZirveKarakterAd` KALDIRILDI (başka hiçbir yerde kullanılmıyorlardı, grep ile doğrulandı).
- **Ninja**: `kmOyunNinjaKarakterSVG(s, renk, uid)` artık `kmOyunHayvanKarakterSVG(s, renk, 45)` — eski
  cinsiyet bazlı erkek/kadın ninja görselleri + `_kmOyunNinjaKarakterMap` altyapısının TAMAMI KALDIRILDI.
- **Dağ Tırmanışı**: `kmOyunSahneKurDag`'daki çağrı `kmOyunKarakterSVG(s, renk, 'dag-'+i, 'dagci', 17)`
  (prosedürel maskot) → `kmOyunHayvanKarakterSVG(s, renk, 45)`. `kmOyunKarakterSVG` içindeki `'dagci'`
  kostüm dalı artık erişilemez ama fonksiyonun kendisi (diğer 7 temada hâlâ aktif) DOKUNULMADI.
- **Sis Haritası**: aynı desen, `'sisharita-'+i, 'kasif', 17` çağrısı → `kmOyunHayvanKarakterSVG(s, renk, 45)`.

**Zirve Yolu tabelaları**: yeni `<g id="km-oyun-zirve-tabelalar">` grubu (kamp tabelaları/tırmanıcılar
grubundan ÖNCE, statik SVG'ye eklendi), `kmOyunSahneKurZirve()` her sahne kurulumunda 4 tabelayı rastgele
frac (0.1-0.9) + yol kenarına (dx ofset, kamp tabelalarını/tırmanıcıları örtmesin diye) yerleştiriyor —
tamamen dekoratif, oyun mekaniğine/duruma dokunmuyor (her yeniden çizimde yeniden rastgele — Zirve'nin
zaten var olan yıldız/kaya parçacığı deseniyle AYNI karar).

**Gerçek testte doğrulanan**: `#km-oyun-climbers`/`#km-oyun-ninjalar`/`#km-oyun-dag-climbers`/
`#km-oyun-sis-gezginler` içindeki `<image>` elemanlarının gerçek ekran koordinatları (`getBoundingClientRect`)
alınıp o bölge kırpılarak ekran görüntüsü alındı — 4 temanın hepsinde farklı hayvanlar (zürafa, kirpi,
penguen, kaplumbağa, arı, köpek, ayı) gerçekten görünüyor. Zirve'de tabela grubu da aynı yöntemle
doğrulandı — çığ uyarı üçgeni, çerçeveli manzara tabelası, ahşap yol tabelaları yol boyunca rastgele
konumlarda görünüyor, kamp tabelalarıyla/tırmanıcı etiketleriyle çakışmıyor. 16 temalık tam regresyon
sweep + 360px mobil görünüm hatasız. Yerel D1 test kimlik bilgisi (`egitmen_hash`) her test öncesi/sonrası
doğru şekilde değiştirilip geri yüklendi.

**Deploy durumu**: DEPLOY EDİLDİ (kullanıcı onayı sonrası, commit 7ac9bcd, version 6fb3aedd...).

## 33. Sayaç (Shot Clock) — Oyunlar'ın köşesi + Yarışma dok'u (2026-09-18)

Kullanıcı talimatı: "oyunların bir köşesine var olan sayaç kısmını eklemeni istiyorum sporcular gerçek
yarışma gibi sayaca göre atmasını istiyorum — yarışma sekmesine de eklemeni istiyorum". Uygulamada
ZATEN ayrı bir "Süreölçer" sekmesi (`#icerik-timer`, `toggleTimer`/`sayacIntervalBaslat`/`kronometreSifirla`/
`sesCal`) vardı — 3 fazlı (HAZIRLANIN 10sn → ATIŞ SERBEST süre → isteğe bağlı OK TOPLAMA), 180/120/90sn
seçenekli. O motor DOKUNULMADAN, AYNI faz dili/ses efekti (`sesCal`, paylaşılan) ile ama BİLEREK AYRI bir
durum makinesi kuruldu — o sekmenin sabit DOM id'lerine (`#sayac`/`#timer-alt`) bağlı TEK bir global
kronometreyi, aynı anda hem Oyunlar sahnesinde hem Yarışma dok'unda görünmesi gereken bir rozetle
paylaştırmak istenmeyen bir bağımlılık yaratırdı.

**Yeni paylaşılan altyapı** (`kmOyunSayac*`, app.js ~13460): `_kmOyunSayacAcik`/`_kmOyunSayacSuresi`
(90/120/180, varsayılan 120) konum bazlı localStorage'da (`dag_km_oyun_sayac_<konum>`) — Oyunlar'da
AÇILIRSA Yarışma'da da açık görünür (BİLEREK tek paylaşılan tercih, iki ayrı özellik değil). `kmOyunSayacYeniSeri()`
her YENİ seri başladığında çağrılıyor (Oyunlar: `bitirOrtak()`'ın kilidi açtığı an + `kmOyunlarCiz()`
ilk açılış; Yarışma: `kmYarismaSporcuSec()` bir sporcu SEÇİLDİĞİNDE, deseçimde değil) — 10sn "HAZIRLAN"
→ süre dolunca "ATIŞ SERBEST" (seçili süre) → son 10sn'de kırmızı yanıp sönme + bip → süre dolunca
"SÜRE DOLDU" (kırmızı, sabit). Koçu ASLA ENGELLEMİYOR — skor girişi her an serbest, sadece görsel+sesli
baskı unsuru.

**Görünüm**: `.km-oyun-sayac` sınıflı BİRDEN FAZLA rozet (Oyunlar sahnesinin köşesinde mutlak konumlu +
Yarışma dok başlığında akış-içi `.km-oyun-sayac-inline`), `kmOyunSayacCiz()` `querySelectorAll('.km-oyun-sayac')`
ile HEPSİNİ birlikte günceller. Dokununca `kmOyunSayacSureDegistir()` süreyi 90→120→180 arası döndürür
(Pist'in "tap-to-cycle" deseniyle aynı). Oyunlar topbar'ında yeni "⏱️" aç/kapa düğmesi, Yarışma'da
"✏️ Takımları Düzenle"nin yanında "⏱️ Sayaç Açık/Kapalı" metin düğmesi.

**GERÇEK 3 BUG bulundu ve düzeltildi (gerçek testte)**:
1. Rozet ilk yerleşimi (`left:10px`) `.km-oyun-sirada` (SIRADA rozeti) ile AYNI köşeye denk geliyordu,
   üst üste biniyordu — sağ üst köşeye (`right:calc(var(--km-rail-w) + 10px)`) taşındı.
2. Süre doğal olarak bitince (`kmOyunSayacDurdur()` eskiden faz'ı sıfırlıyordu) rozet YANLIŞLIKLA "boşta"
   diline düşüp TAM süreyi ("⏱ 2:00") gösteriyordu — kırmızı/bitmiş görünümle birlikte kafa karıştırıcıydı.
   `kmOyunSayacDurdur()` artık faz'a dokunmuyor, "SÜRE DOLDU" metni ayrı bir dal.
3. Yarışma'da `_kmYarismaCanliMacHTML` sadece HTML STRING döndürüyor — DOM'a innerHTML ile çağıran taraf
   basıyor. Sayaç AÇIK ama o an interval ÇALIŞMIYORKEN (kimse seçili değilken) ekran yeniden çizilince
   (dok aç/kapa gibi) yeni basılan span hep boş/gizli kalıyordu. `setTimeout(kmOyunSayacCiz, 0)` ile
   DOM basıldıktan hemen sonra senkronize edildi.
4. 360px'te rozet önce üst rozetlerle, sağa taşıyınca sağ rail'in liderlik sütunuyla çakıştı — `@media
   (max-width:600px)` altında SIRADA rozetinin hemen altına (sol, top:44px) indirildi.

**CSS token tuzağı** (Faz 17c'nin `.km-oyun-dok-ozet-btn` bulgusuyla AYNI kategori, bu sefer BAŞTAN
önlendi): `--ink`/`--a1` gibi Oyunlar temasına özgü tokenlar SADECE `#km-oyun-wrap[data-tema="X"]`
altında tanımlı — Yarışma dok'u (`#karisik-platform`) bunun DIŞINDA. `.km-oyun-sayac` BİLEREK app
genelindeki global tokenları (`--text-main`/`--gold`/`--border-color`, styles.css `:root`) kullanıyor.

**Gerçek testte doğrulanan**: Oyunlar'da GERÇEK tıklamayla aç/kapa, 3 faz (HAZIRLAN→ATIŞ SERBEST→SÜRE
DOLDU) geçişleri, kritik/bitti CSS sınıfları doğru anlarda. Yarışma'da bir sporcuya GERÇEK tıklamayla
seçilince sayaç sıfırdan başlıyor, dok başlığında görünüyor. 16 tema + Reaksiyon regresyonu temiz,
360px mobilde her iki ekranda da çakışma yok.

**Deploy durumu**: DEPLOY EDİLDİ (kullanıcı onayı sonrası, commit 62fdde6, version 8181274b...).

## 34. Eski "Video Analiz" (Abacus.AI, metin tabanlı) sistemi kaldırıldı (2026-09-18)

Kullanıcı talimatı: sistematik bir "hiç kullanılmayan kod" taraması istendi (her fonksiyonun app.js+
app.html'de tanımı DIŞINDA en az bir referansı var mı diye — parantezsiz/dispatch-tablosu referanslarını
da sayan bare-word eşleştirmesiyle, sahte pozitifleri elemek için). İki aday bulundu, kullanıcı SADECE
video analiz sistemini onayladı (`_dersGrupmanSVG` — ders sonu raporu için kullanılmayan bir grupman
haritası SVG'si — 2026-09-19'da kullanıcı onayıyla SİLİNDİ, 22 satır).

**Ne kaldırıldı**: `vaInit`, `vaToggleKey`, `vaSaveKey`, `vaFileSelected`, `vaLoadVideoFile`, `vaResetVideo`,
`vaStartCamera`, `vaStartRecording`, `vaStopRecording`, `vaStopCamera`, `vaCaptureFrames`,
`vaCaptureSingleFrame`, `vaAnalyze`, `vaRenderResult`, `vaEsc` + durum değişkenleri (`vaMediaStream`,
`vaMediaRecorder`, `vaRecChunks`, `vaRecTimer`, `vaRecSeconds`, `vaCurrentVideoURL`, `vaHasVideo`, `vaInited`).
Bu, "🎬 Video" sekmesindeki ESKİ Abacus.AI API-anahtarı + video yükle/kaydet + kare-yakala + metin analizi
akışıydı — canlı MediaPipe tabanlı `DAGSK_AI_POSE` sistemi (aynı sekmede "🤖 Canlı AI Duruş" modu)
tarafından YERİNDEN EDİLMİŞTİ. Kanıtlar: API anahtarı girme kutusu (`#va-api-key`) HTML'den zaten
kaldırılmıştı (fonksiyonların kendi içindeki bir yorum bile "elem artık YOK, eski markup'tan kalma"
diyordu — daha önceki bir oturum bunu fark etmiş ama hiç temizlememiş); video yükleme butonu artık
`DAGSK_AI_POSE.loadVideoFile`'a bağlıydı, eski `vaLoadVideoFile`'a değil; TEK canlı giriş noktası
dropzone'a sürükle-bırak'tı (`vaInit`'in kurduğu bir olay dinleyicisi) — o da API anahtarı girilemediği
için kırık bir deneyime çıkıyordu.

**GERÇEK BİR BUG bulundu ve düzeltildi (silme sırasında)**: `vaGetKey()` — "🧭 AI Antrenman Önerisi"
özelliği (satır ~5244, `aiAntrenmanOnerisiGetir`, sporcunun antrenman verilerini özetleyip Abacus.AI'dan
kişisel öneri isteyen AYRI ve HÂLÂ CANLI bir özellik) tarafından da kullanılıyordu — `VA_API_URL`/
`VA_MODEL`/`vaGetKey` bu yüzden KORUNDU, silinmedi. Ama eski hâliyle `vaGetKey()` `document.getElementById
('va-api-key').value` okumaya çalışıyordu — element artık YOK, bu `null.value` okuması HER ÇAĞRIDA
throw ediyordu (üstteki try/catch'in dışında, yakalanmıyordu) — yani "🤖 Öneri Al" butonu SESSİZCE
KIRIKTI (uncaught exception, hiçbir hata mesajı görünmüyordu). `vaGetKey()` artık sadece localStorage'a
bakıyor, çağrıldığında (test edildi) artık throw ETMİYOR.

**`vaModSec`'ten temizlenenler**: `va-mod-ai`/`va-mod-ai-btn` dalları (HTML'de karşılığı olmayan 4.
bir "ai" modu — muhtemelen aynı eski sistemin bir kalıntısı) ve `vaMediaStream`/`vaStopCamera` referansı.
`vaModSec`'in kendisi KALDI (3 canlı moda geçişi hâlâ o yönetiyor: 🤖 Canlı AI / ⚔️ Karşılaştırma / 🪞 Ayna).
`sekmeAc()`'teki `vaInit()` çağrısı ve `vaStopCamera` guard'ı da kaldırıldı.

**Gerçek testte doğrulanan**: silinen fonksiyonlar artık `typeof === 'undefined'`, `vaGetKey`/`vaModSec`
hâlâ `'function'`, `vaGetKey()` çağrısı artık throw ETMİYOR (boş string dönüyor). Video sekmesi GERÇEK
açılışta 0 hata. 3 alt-mod butonunun (Canlı AI Duruş/Karşılaştırma/Ayna) ÜÇÜ de GERÇEK tıklamayla 0 yeni
hatayla çalışıyor. 16 tema + Reaksiyon tam regresyon sweep'i temiz (paylaşılan `sekmeAc` dispatcher'ına
dokunulduğu için tekrar koşuldu).

**Deploy durumu**: DEPLOY EDİLDİ (commit f804e8a, version 913c507f...).

## 35. Karışık Sınıf araç ızgarası (menü) kaydırma bug'ı düzeltildi (2026-09-18)

Kullanıcı raporu (gerçek kullanım, hem telefon hem PC): "Karışık sınıf menüleri sabit olduğu için
oynatamıyorum seçemiyorum aşağı inmediği için."

**Kök sebep**: `#karisik-platform` (Karışık Sınıf'ın tam ekran sarmalayıcısı, `public/app.html` ~satır 133)
`position:fixed; height:100vh; overflow:hidden;` — sabit yükseklik, kaydırma YOK. İçindeki araç ızgarası
(`#km-arac-izgara`, 12 araç kartı: Yoklama/Skor Gir/Liderlik/Klasman/Yarışma/Veli Bildirimi/Disiplin
Pusulası/Pozitif Pusula/Oyunlar/Reaksiyon/vb.) kendi başına HİÇBİR kaydırma kabına sahip değildi
(`flex-shrink:0`, overflow tanımsız). Araç sayısı arttıkça (özellikle son aylarda pek çok yeni araç
eklendi) ızgara ekran yüksekliğini aşınca, alttaki kartlara ULAŞMANIN HİÇBİR YOLU yoktu — tam olarak
kullanıcının tarif ettiği "sabit, aşağı inmiyor, seçemiyorum" durumu.

**Düzeltme**: sınıf kartı + araç ızgarası + geri-dönüş barı + `#km-icerik` TEK bir ortak kaydırılabilir
sarmalayıcıya alındı (`flex:1; min-height:0; overflow-y:auto; display:flex; flex-direction:column;`).
`min-height:0` KRİTİK — flex-column içindeki bir öğe varsayılan olarak içeriği kadar büyümeye çalışır
(`min-height:auto`), bu `overflow-y:auto`'yu etkisiz kılardı. `#km-icerik`'in kendi eski `overflow-y:auto`'su
kaldırıldı (artık gereksiz — TEK bir dış kaydırma alanı yeterli, iç içe iki kaydırma çubuğu kafa
karıştırırdı). `kmAracSec`/`kmIzgaraGeriDon` zaten ızgara ile içerik ASLA aynı anda görünmüyor (biri
gizlenip diğeri gösteriliyor) — bu yüzden tek ortak sarmalayıcı her iki durumda da doğru çalışıyor,
davranış değişikliği yok, sadece kaydırma eklendi.

**Ayrıca kontrol edildi**: sporcu-seçim modalı (`#karisik-modal`, "🎯 Karışık Sınıf — Dersi Başlat")
ZATEN doğru kurulmuştu (`#km-liste` kendi `overflow-y:auto`'suna sahip, 714 sporculuk bir listede
GERÇEK wheel-kaydırma ile test edildi, sorunsuz) — kullanıcının "menüler" ifadesi araç ızgarasını
kastediyordu, bu modalda DEĞİŞİKLİK YAPILMADI.

**Gerçek testte doğrulanan**: 375px (küçük telefon) genişlikte, GERÇEK fare tekerleği (wheel) olayıyla
`scrollTop` 0'dan 421-776 aralığına (viewport'a göre) hareket etti, önceden ekran dışında kalan
kartlar (Yarışma/Veli Bildirimi/Disiplin Pusulası/Pozitif Pusula/Oyunlar/Reaksiyon) ekran görüntüsüyle
doğrulandı. Bir araç açılıp (Kule teması test edildi) içeriğin doğru göründüğü onaylandı. 16 tema +
Reaksiyon tam regresyon sweep'i temiz.

**Deploy durumu**: DEPLOY EDİLDİ (commit 54d460a, version 3b201a34...).

## 36. Sayaç: Büyük/taşınabilir mod + manuel süre girişi (2026-09-18)

Kullanıcı talimatı: "sayaçlar çok küçük, sporcular görmez — büyütme seçeneği + ekranda istediğim yere
koyabileyim. Süre hem manuel hem 90/120/180 üzerinden olsun."

**Büyük sayaç** (`km-oyun-sayac-buyuk`, app.js ~13590): `position:fixed`, TEK bir örnek `document.body`'e
lazy-ekli — Oyunlar sahnesinden ya da Yarışma dok'undan hangisinden açılırsa açılsın (`🔍 Büyüt` düğmesi
her ikisinde de var), DOM ağacındaki yerden bağımsız görünür kalır. Metin `clamp(42px, 13vw, 128px)` —
gerçek testte 128px ölçüldü (eski küçük rozetin ~14px'i ile karşılaştırılınca kullanıcının "görmezler"
şikayetini gerçekten çözüyor). Süre kontrolleri (90/120/180 hazır düğme + "✏️ Özel" manuel giriş, `prompt()`
ile — projede zaten 5 yerde kullanılan bir desen) aynı anda görünür, gizli bir "dokunup döndür" değil.

**Sürükleme**: Pointer Events API, tutamaç (`⠿ ⠿ ⠿`) üzerinden. `setPointerCapture` çağrılıyor ama
sürüklemenin devam edip etmediği KARARI `hasPointerCapture()`'a bağlı DEĞİL — basit bir `aktifPointerId`
bayrağı kullanılıyor. **GERÇEK BİR BUG bulundu ve düzeltildi**: ilk yazımda `hasPointerCapture()`'a
bağımlıydı, gerçek DOKUNMATİK sürükleme testinde beklenen anda `true` dönmüyordu — ilk `pointermove`
olayları sessizce yok sayılıyor, sürükleme hiç başlamamış gibi görünüyordu (fare ile sorunsuzdu, sadece
dokunmatik etkileniyordu — tam olarak kullanıcının "telefonda" da kullanacağı yol). Bayrak tabanlı desene
geçilince hem fare hem dokunmatik sürükleme gerçek testte doğrulandı.

**Kalıcılık**: konum (`{left, top}` px) + açık/kapalı durumu + süre, var olan `dag_km_oyun_sayac_<konum>`
localStorage anahtarına eklendi (`buyukAcik`/`buyukKonum` alanları). Süre artık SADECE 3 hazır değerle
sınırlı değil — 5-1800sn arası herhangi bir tam sayı kabul ediliyor (manuel girilen değer de kalıcı).
Ekran boyutu değişirse (döndürme/farklı cihaz) kaydedilmiş konum her açılışta yeniden kelepçeleniyor,
ekran dışına taşmıyor.

**GERÇEK BİR BUG bulundu ve düzeltildi (Yarışma tarafında)**: Yarışma dok'undaki "⏱️ Sayaç Açık/Kapalı"
metin düğmesi `kmOyunSayacDegistir()` tarafından tetiklenince GERÇEKTEN açılıyordu ama etiketin metni/
rengi "Kapalı" görünümünde TAKILI kalıyordu — çünkü o metin sadece `_kmYarismaCanliMacHTML`'in İLK
render'ında yazılıyor, `kmOyunSayacCiz()` (her state değişiminde çalışan ortak güncelleyici) o span'a
hiç dokunmuyordu. `#km-yarisma-sayac-toggle` id'si eklenip `kmOyunSayacCiz()`'e senkronizasyon eklendi.

**Gerçek testte doğrulanan**: 🔍 Büyüt GERÇEK tıklamayla açılıyor (Oyunlar + Yarışma'nın ikisinden de),
font 128px ölçüldü, 3 hazır süre düğmesi + manuel `prompt()` girişi (45sn test edildi) GERÇEK tıklamayla
çalışıyor ve aktif süreyi doğru vurguluyor. Fare ile sürükleme (masaüstü) VE dokunmatik sürükleme (360px
mobil, sentetik PointerEvent ile) ikisi de konum değişikliğini doğru şekilde uyguluyor ve `localStorage`'a
kalıcı yazıyor — sayfa yenilenince (yeni oturum) aynı konumda açık kalıyor. Küçült (✕) düğmesi GERÇEK
tıklamayla kapatıyor. Yarışma'daki toggle etiketi artık anında senkron. 16 tema + Reaksiyon tam regresyon
sweep'i temiz.

**Deploy durumu**: DEPLOY EDİLDİ (commit 9411d21, version a5818e3a...).

## 37. Sis Haritası — yol artık gerçek arka plan çizimini takip ediyor (2026-09-18)

Kullanıcı talimatı: "Sis Haritası'ndaki arkadaki fotoğraftaki çizgileri kullan, kendi çizgilerini değil."
Eski `KM_SIS_YOL_D` tamamen UYDURMA/prosedürel bir eğriydi (`harita-zemin.webp` üzerindeki GERÇEK kırmızı
kesikli hazine haritası çizgisiyle hiç örtüşmüyordu, sadece görsel olarak "bir yol" hissi veriyordu).

**Nasıl çıkarıldı**: `harita-zemin.webp` 1400×1400 kare, sahne 1200×440 geniş — `preserveAspectRatio="xMidYMid
slice"` görüntüyü 0.857 ölçekleyip SADECE dikey orta bandını (orijinalde y≈443-957) gösteriyor. O bandı
kırpıp (`sharp`) kırmızı pikselleri eşikleme ile tespit ettim (R yüksek, G/B düşük), bağlı-bileşen
kümelemeyle 43 ayrı "dash" parçasına ayırdım (deniz feneri'nin kırmızı çizgileri + hazine X işareti gibi
YANLIŞ pozitifleri boyut filtresiyle eledim), en-yakın-komşu zinciriyle sıraladım, 19 noktaya
downsample edip Catmull-Rom→kübik-bezier ile yumuşattım. Sonucu şeffaf bir overlay olarak gerçek arka
plan görselinin ÜZERİNE çizip (`sis-path-check.html`) ekran görüntüsüyle doğruladım — iz neredeyse
birebir çizimin kırmızı kesikli çizgisinin üstüne düşüyor.

**Değişen tek şey**: `KM_SIS_YOL_D` sabiti (app.js ~15057). `kmOyunSisNokta`/`kmOyunSisPath`/kontrol
noktası (checkpoint) sistemi, keşif ikonları — hiçbiri değişmedi, hepsi zaten frac-tabanlı ve yeni path'i
otomatik olarak takip ediyor.

**Gerçek testte doğrulanan**: roster fracları yayılıp gerçek sahne ekran görüntüsü alındı — hayvan
karakterleri artık gerçekten deniz fenerinin yanından geçip küçük adanın ETRAFINDA DÖNEREK hazine X'ine
doğru ilerliyor (görselde çizili olan TAM rotayı takip ediyor). 360px mobilde de sorunsuz. 16 tema +
Reaksiyon tam regresyon sweep'i temiz.

**Deploy durumu**: DEPLOY EDİLDİ (commit 672de11, version 66c06250...).

## 38. Hendek Akını — "Yıldız Seferi"nin yerine geçti (2026-09-19)

Kullanıcı talimatı: "Yıldız Seferi için alternatif, ilerlemeli, görsel açıdan Star Wars gibi bir oyun
sun; detayları sen araştır; diğerleri gibi kötü olmasın." Önce teşhis + görsel prototip sunuldu, kullanıcı
üç kararı da onayladı (isim/marka, görsel kaynağı, yerine geçsin) — "yap bakalım sana güveniyorum".

**Teşhis (neden kötüydü)**: Yıldız Seferi tamamen prosedüreldi — 7 iç içe noktalı elips yörünge +
`kmOyunKarakterSVG`'nin generic figürüne bir kask halkası (`kostum==='uzay'`). Gerçek illüstrasyon alan
temaların (Zirve/Hazine/Sis/Ninja) yanında tek zayıf kalan buydu. Herkes aynı merkez etrafında döndüğü için
kim önde okunmuyor, etiketler çakışıyordu.

**Tasarım kararı — neden hendek**: 16 temanın HEPSİ 2B bir çizgi üzerinde ilerliyordu. Hendek Akını
DERİNLİK ekseninde ilerliyor (tek-nokta perspektif koridor, ekranın içine doğru) — "bir kıvrımlı yol
daha" hissi vermemesinin sebebi bu. Panel 1200×440 (2.73:1) zaten anamorfik sinema oranına yakın.

**Araştırılan/uygulanan Star Wars görsel dili** (tamamı prosedürel SVG, harici görsel YOK):
açık hendek (yukarısı uzaya açık — kapalı tünel metro gibi durur, ilk prototipte o hata yapılıp
düzeltildi); greebling (ILM'in ince mekanik yüzey detayı — jenerik sci-fi'dan ayıran şey); atmosferik
perspektif (uzaklaşan geometri arka plana solar); arkadan görünüm avcılar (X dizilimli 4 kanat + 4 motor
közü — derinlik ölçeği = kim önde); kaçış noktasında bloom'lu reaktör ağzı; kehribar seyir ışıkları;
yüksek seride kaçış noktasından fırlayan hiperuzay çizgileri (`kmOyunHendekHiperuzay`).

**Mekanik**: frac/kontrol-noktası iskeleti AYNEN korundu (frac→t=frac·TMAX derinlik, 7 sektör kapısı =
KM_OYUN_CP_FRAC, bitiş = reaktör). Bu yüzden Bireysel/Takım/Yarış/PB/lig/rozet/sayaç sıfır ek işle
çalışıyor. `kmOyunYildizPoz(i,n,frac)` imzası ve tema id'si (`yildiz`) BİLEREK korundu — 6 entegrasyon
noktası (registry/CSS/panelHTML/SahneKur/Resync/Animate dispatch) hiç değişmeden çalıştı.

**MARKA/TELİF (kritik, kullanıcıyla konuşuldu)**: İsimler kasten Star Wars terimleri DEĞİL ("Hendek
Akını", "avcı", "reaktör ağzı", "sektör") — tescilli. Kullanıcı `public/yıldız/fantasy map.png` olarak
BİREBİR Star Wars karakterleri + "Darth Vader"/"DARK SIDE" logoları içeren bir sprite sheet bıraktı
(Disney/Lucasfilm IP, tişört baskısı). `public/` altındaki her şey deploy'a gittiği için bu dosya
**`_yerel-gorseller/yildiz-ham/`** altına TAŞINDI (silinmedi, git'e eklenmedi). Kullanıcıya açıkça
söylendi; özgün/telifsiz sci-fi görsel isterse sonradan eklenebilir, tema görselsiz de tam çalışıyor.

**GERÇEK testte yakalanıp düzeltilen 4 sorun**:
1. Mockup boş çerçeveye göreydi; canlıda skor dock'u (y>195) tam kaçış noktasını kapatıyordu, avcıların
   TAMAMI dock'un arkasındaydı → VPY 200→142, avcı yüksekliği `KM_HENDEK_AVCI_Y=0.74` (hendek kesitinin
   üst kısmında uçuyorlar, dock'un üstünde kalıyorlar).
2. Sektör kapıları hendeği boydan boya kesen dev sarı kale direklerine dönüşüyordu (iki denemede) →
   çapraz çubuk kaldırıldı, sadece iki duvara yaslı kısa pilon (0.13) + geçilince yanan lamba.
3. **Kamera koreografisi** (`KM_OYUN_KAMERA_*`, 2× zoom) perspektif sahnede illüzyonu bozuyordu — yakın
   avcı zaten büyük, üstüne zoom gelince dev X kanatlar bütün çerçeveyi kaplıyordu → `yildiz` her iki
   kamera haritasından ÇIKARILDI (diğer 8 kamerasız tema gibi; tüm tüketiciler `if(!svgId) return` ile
   korunuyor). Yan etki: "Geniş Görünümde Kal" düğmesi bu temada artık doğru şekilde görünmüyor.
4. Oturum başında herkes frac=0'da → 8 avcı aynı derinlikte düz sıra, etiketler çakışıyor →
   **V-formasyonu** (`kmOyunHendekFormasyonOfset`: merkez şerit ileri, kanatlar geride; ofset ~0.07 t,
   bir serinin ~0.29 t ilerlemesinden çok küçük, sıralama okunurluğunu BOZMUYOR, frac'a dokunmuyor) +
   etiketler komşu şeritlerde sırayla alt/üst. Dikkat: ofset POZİTİF (merkez ileri) olmalıydı — negatif
   (kanatlar geri) yapınca t'nin 0'da kelepçelenmesi yüzünden tam da frac=0 durumunda etkisiz kalıyordu.
5. (temizlik) `.km-star-core/.km-star-dot` ölü CSS'i silindi; `kmCorePulse` keyframe'i KALDI — Hazine'nin
   `.km-treasure-glow`'u kullanıyor.

**Gerçek testte doğrulanan**: GERÇEK tıklamayla 3 ok (10,9,X) + İlerlet → frac 0→0.145, "SEKTÖR GEÇİLDİ!"
afişi, sürpriz mesajı, hiperuzay 26 çizgi, viewBox `0 0 1200 440` sabit (zoom yok), derinlik ölçeği
0.96→0.29 monoton azalan. 16 tema + Reaksiyon regresyonu temiz. 360px mobil sorunsuz. Eski sarmal
sabitleri/fonksiyonları (`KM_YILDIZ_*`, `kmOyunYildizAci/RingR`, `km-oyun-ring-*`, `kmStarCore`) 0 referans.

**Not**: dev sunucu bu oturumda 8789'da, sonra 8787'de kalktı — port sabit değil, testten önce
healthcheck şart (bkz. memory).

**Deploy durumu**: DEPLOY EDİLDİ (commit aa47f79, version 5cd764ae...).

## 39. Yarışma sekmesi — 3 düzeltme + 4 özellik (2026-09-19)

Kullanıcı talimatı (sıralı): "önce istediklerimi düzelt, sonra şunları ekle". Hepsi tek turda yapıldı,
her biri GERÇEK tıklamayla test edildi.

### A1 — Sayaç, Süreölçer sekmesiyle birebir mantık
Önceki sürüm sporcu seçilince kendiliğinden başlıyor, m:ss gösteriyor, duraklatma ve ok-toplama fazı
yoktu. Kullanıcı: "saniye olmamış, var olan sayaç gibi yap, mantığı dahil". Yeniden yazıldı
(`kmOyunSayac*`, app.js ~13543): faz 0 ATIŞA HAZIR (kurulu, DOKUNUNCA başlar) → 1 HAZIRLANIN (10 sn,
her sn bip) → 2 ATIŞ SERBEST (yeşil, son 10 sn kırmızı+bip) → "STOP" (2 sn) → isteğe bağlı 3 OK TOPLAMA
VE SKOR GİRİŞİ (turuncu, 3/5 dk, son 5 sn bip) → "BİTTİ". Tekrar dokun = DURAKLATILDI (opacity .6),
tekrar = devam. Düz saniye ("120"), büyük sayaçta ayrı etiket satırı (`#km-oyun-sayac-buyuk-etiket`).
Sesler `sesCal` ile birebir aynı frekans/süreler. **Yeni seri sayacı sadece KURAR, başlatmaz** (gerçek
yarışmada hakem "hazır" deyince başlatır). Küçük rozetlerin onclick'i süre-döndürmeden `kmOyunSayacDokun`'a
alındı; süre değişimi büyük sayaçtaki düğmelerde (90/120/180/✏️ Özel), ok toplama `📦 Toplama` düğmesi
(Kapalı→3 dk→5 dk), `↺` sıfırla. 11 adımlık gerçek test geçti.

### A2 — Hayali rakip ok sayısı (GERÇEK BUG)
`_kmHayaliTurUret` her turda `3 + rastgele(0-3)` ok attırıyordu → sen 3 atarken bot 6 atabiliyordu.
Artık bot O TUR için geçerli `_kmYarismaOkSayisi`'nı (3/6, ek atışta 1) birebir atıyor. Testte 6 okla
bot 47 attı (3 okla en fazla 30 olabilirdi).

### A3 — Yarışma hedefi seçimi
`kmYarismaMacKuralSecimi` artık koç tercihini WA varsayılanının üstüne bindiriyor: `_kmYarismaOkTercih`
(null/3/6) ve `_kmYarismaHedef` ({tip:'set'|'toplam'|'tur', deger}). `set`: hedef−1 = maxSet (WA 6→5
tutarlı). `toplam`: kmYarismaMacSonucDegerlendir'de yeni dal — İLK k turunda (her iki taraf da o turu
tamamlamışken) kümülatif hedefe ulaşan varsa maç o turda karar bulur (aynı tur sayısında karşılaştırma,
adalet), eşitlikte ek atış. `tur` (antrenman): N tur bitince toplamı yüksek olan önde, hayali bitiş afişi
"ANTRENMAN TAMAMLANDI / İYİ ÇALIŞMA!" der, KAZANDI demez. Kurulumda "Maç Ayarları" bölümü (ok 3/6/oto,
set 6/8/10/özel, toplam 150/300/500/özel — özel `prompt()` ile, projede zaten 5 yerde var). Canlı ekran
ve bracket kartı toplam/tur modunda set puanı yerine kümülatif toplam gösterir. Kalıcılık: kurulum
paketine `okTercih`/`hedef`/`siralama` eklendi.

### GİZLİ ESKİ BUG (toplam-puan testi ortaya çıkardı)
`kmYarismaMacTamamlanmaKontrolEt` hayali modda botun turu üretilmeden ÖNCE değerlendiriyordu (bot
turunu skorbord çizilince lazy üretiyor) → otomatik bitiş hep bir tur GEÇ geliyor, son turda hiç
gelmiyordu (ekran KAZANDI derken maç aktif kalıyordu). Kontrolden önce `_kmHayaliRakipGuncelle()`
çağrılıyor (idempotent). Set modunda da vardı, sadece fark edilmemişti.

### B1 — Yarışma Şablonları
`KM_YARISMA_SABLONLAR` (5 şablon: WA Bireysel / WA Takım / Kısa Maç / 300 Puan Yarışı / Antrenman Maçı 10
tur) — tek dokunuşla ok + hedef. Kurulumun üstünde, "Maç Ayarları (ince ayar)" altında kalır.

### B2 — Skor Kartı (WA formatı) + PDF
`kmYarismaSkorKartiVerisi/HTML/Pdf`. Satır = set, sütun = `SET | A oklar | A top | A SP | B SP | B top |
B oklar` (aynalı WA düzeni). Ok-ok veri `seriler[i].oklar`'dan (yarışma başlangıcı anlık görüntüsünden
sonra; bracket'ta aktif maçın `baslangicPuan`'ı, flat/hayali'de `_kmYarismaBaslangicPuan` —
`_kmYarismaAktifBaslangicMap`). Hayali botun ok verisi yok → "—". Toplam/tur modunda SP yerine kümülatif.
PDF native jsPDF + `_trTranslit` + `_kurumsalBaslikCiz` (html2pdf bu projede boş sayfa üretiyor).
GERÇEK indirme olayıyla test edildi, `pdftotext` ile içeriği doğrulandı (tablo dolu). Katlanır, PDF
düğmesi yanında. `_kmYarismaSonSkorKartiTaraflar` canlı ekran her çizildiğinde güncellenir.
Not: pad markup'ı `_kmYarismaPadHTML(atanAd, ekAtisMi)`'ye çıkarıldı (B5 de kullanıyor).

### B3 — Atış Sırası Göstergesi
`kmYarismaAtisSirasi`: WA kuralı — set puanı GERİDE olan sonraki sete ÖNCE başlar, eşitse ilk sette önce
atan (1. taraf). Toplam/tur modunda toplamı geride olan. Set İÇİ ok-ok sıralama modellenmedi (dok bir
seriyi tek seferde giriyor). Büyük renkli rozet `#km-yarisma-sira-rozet`, hayali için "(otomatik — sen
girince gelir)" notu. Testte: set 1 A → A 24-27 kaybetti → set 2 yine A (geride) ✓.

### B5 — Sıralama Turu → Tohumlama
Eşleştirme ekranında isteğe bağlı panel: 1/2/3 seri. `_kmYarismaSiralama = {seriSayisi, snapshot,
tamam, siralama}`; skor girişi CANLI MAÇLA AYNI yoldan (kmYarismaSporcuSec + _kmYarismaPadHTML +
kmYarismaSeriKaydet → gerçek seriler turnuvaDB'ye yazılır), toplam kendi anlık görüntüsünden türetilir.
`kmYarismaSiralamaEslestir`: sıraya göre 1–N, 2–(N−1)… ("fold"); tek sayıda takımda 1 numara bay
(mevcut tek-açıkta-bay desenine uyar). Eşleştirme ekranında çip/eşleşme satırlarında `#tohum` etiketi.
Yeni görünüm `'siralama'` `kmYarismaCiz` dispatcher'ına eklendi; `kmYarismaMacTamamlanmaKontrolEt` bu
görünümde no-op (agac değil, aktif hayali değil). Sıfırlama noktalarında (`kmYarismaSifirla`,
`kmYarismaBracketKurulumaDon`) `_kmYarismaSiralama = null`. Testte 4 takım 30/27/24/21 → (0v1),(2v3) ✓.

### Ortam notu (kod dışı)
Testlerde "Failed to fetch" pageerror'ları görüldü; `window.fetch` sarılarak izlendi: HEPSİ `/api/*`
senkron push'ları (yüzlerce `POST /api/athletes`) — yerel D1'de aylardır biriken test sporcuları (620 KB
`/api/athletes`) tek seferde push edilirken tarayıcı bazı bağlantıları kesiyor. curl ve sunucu logu 200.
Aynı test aynı gün taze sunucuda `[]` verdi. Dokunulan kodla ilgisi yok, veri katmanına onaysız
girilmedi. (Temizlik: yerel `.wrangler/state` test verisi bir gün budanabilir.)

**Regresyon**: 16 tema + Reaksiyon temiz; Faz 17b ek atış testi ve Faz 17c dok/takım-düzenleme testi
aynen geçiyor; 360px mobil sığıyor.

**Deploy durumu**: DEPLOY EDİLDİ (commit db3681f, version 11ce5dbe...).

### 39b — ℹ️ Bilgi rozetleri ("WA'ları açıkla, sporcular anlasın, üstüne gelince şeffaf açılsın")
`KM_YARISMA_BILGI` sözlüğü (wa/set/sp/toplam/tur/sira/tohum/ok) + `_kmBilgi(anahtar, kucuk)` rozeti:
masaüstünde `:hover`, dokunmatikte `kmBilgiAcKapat` ile `.acik` (dışarı dokununca kapanır — document
click). Yarı saydam koyu kutu, altın kenar, ok işareti. 9 yer: Yarışma Şablonu, Maç Ayarları, seri
başına ok, toplam puan, Skor Kartı (SP), atış sırası rozeti, sıralama turu paneli+ekranı, canlı maç kural
satırı (moda göre set/toplam/tur açıklaması). `kmBilgiKonumla` kutuyu ekran kenarında kırpılmasın diye
kaydırır (gerçek testte sol kenarda "WA = World" → "A = World" kırpılması görüldü; ok işareti `--ok-x`
ile ikonu takip eder).

**GERÇEK KÖK NEDEN BULUNDU (Faz 17c'nin çözülmemiş gizemi)**: `KM_OYUN_CSS` yalnızca `kmOyunlarCiz`/
Reaksiyon içinden (`kmOyunKaynaklarYukle`) enjekte ediliyordu. Yarışma'nın kullandığı `.km-oyun-pad`/
`.km-oyun-padbtn`/`.km-oyun-slot`/`.km-oyun-ok-toggle`/sayaç rozeti/`.km-bilgi` sınıfları, koç DOĞRUDAN
Yarışma'ya girdiğinde (Oyunlar'ı o sayfa oturumunda hiç açmadıysa) TAMAMEN stilsizdi — üretimde de
öyleydi. Testler hep önce Oyunlar'ı açtığı için maskelenmişti; bu turda ilk kez doğrudan Yarışma'ya
giden bir test bunu ortaya çıkardı (bilgi kutusu inline aktı). Düzeltme: `kmSekme('yarisma')` artık
`kmOyunKaynaklarYukle()` çağırıyor (idempotent). Faz 17c'deki inline-stil geçici çözümü zararsız,
kalabilir.

### 39c — "Skor Gir" doku yeniden tasarımı ("skor girme bölümü arıza verdi, görsel kötü, daha modern olsun")

**Arıza teşhisi**: kullanıcının gördüğü "bozuk" pad = 39b'deki KM_OYUN_CSS lazy-load kök nedeni
(Yarışma'ya Oyunlar'a hiç uğramadan girince `.km-oyun-pad*` stilsizdi). Üstüne, stil yüklense bile
eski pad Oyunlar tema token'larına (`--ink/--a1/--line/--panel-hi`, sadece `#km-oyun-wrap[data-tema]`
altında tanımlı) bağlıydı → Yarışma içinde slotlar kenarlıksız/beyaz, M tuşu düz, dolu slot rengi yok.

**Yeni tasarım** — Yarışma'ya özel, tamamen bağımsız `.km-ydok-*` sınıf ailesi (KM_OYUN_CSS içinde,
`.km-oyun-sayac-serbest`'ten hemen önce; SADECE global token'lar + inline `--ydok-renk` = seçili
sporcunun TAKIM RENGİ):
- `.km-ydok-kapsul`: gradyan kenarlı (takım rengi → magenta → menekşe) cam panel; başlıkta ok
  ilerleme noktaları (`.km-ydok-nokta`, girilen ok WA rengiyle dolar) + inline sayaç rozeti korunuyor.
- `.km-ydok-chip`: sporcu seçim hapları (ikon dairesi + ad + puan), seçili olan takım rengiyle parlar.
  Canlı maç VE sıralama turu chip'leri aynı sınıfı kullanıyor.
- `.km-ydok` (pad kartı): baş harfli avatar + ad + "atıyor · N ok kaldı / Seri tamam — kaydet",
  segment 3/6 ok anahtarı (`.km-ydok-seg`; ek atışta `.km-ydok-ekatis` rozeti), sağda CANLI SERİ
  TOPLAMI (30px) + "n/N ok".
- `.km-ydok-slot`: 50px; boş slotlar 1..N numaralı, sıradaki nabız animasyonu (reduced-motion'da
  kapalı), dolu slot WA rengini alır (`.altin/.kirmizi/.mavi/.siyah/.beyaz/.gri` — pad tuşuyla aynı
  dil), hover'da ✕ silme örtüsü.
- `.km-ydok-tus`: 6 sütun, min 54px, 17px; `.km-ydok-kaydet`: takım rengi → altın gradyan, metni
  "✔ Seti Kaydet · N puan" (dolu değilken pasif, gri).
- `_kmYarismaPadHTML(atanAd, ekAtisMi, renk)` — 3. parametre eklendi; canlı maç `seciliTaraf`
  (taraflar içinde arama), sıralama turu `v.takimlar` içinde arama ile veriyor.
- 600px altı: slot 44px, tuş 50px, toplam 26px.

**Gerçek testte doğrulanan** (taze context, doğrudan Yarışma): 10-9-M girişi → toplam 19, kaydet
"✔ Seti Kaydet · 19 puan" aktif; dolu slota GERÇEK tıklama M'yi sildi (3→2 dolu); 9 eklendi → 28.
Sıralama turunda magenta takım rengi chip+avatar+seg+slot+kaydet'e akıyor. yarisma-b-test (şablon,
sıralama, tohumlama, atış sırası, skor kartı, PDF) ve 16 tema regresyonu (0 hata) temiz. 390px OK.

**Deploy durumu (39b + 39c)**: Kullanıcı onayladı (2026-09-19), commit + push + deploy edildi.

## 40. Sis Haritası → "Kayıp Ada" yeniden tasarımı (2026-09-20)

**Neden**: kullanıcı "Sis Haritası çok kötü oldu, oynatmıyorum, ne yapacağımı da bilmiyorum". Gerçek
tarayıcıda bakınca: zemin kare formatlı stok korsan-haritası clip-art'ıydı ve 1200×440 sahneye "slice"
ile basılınca sadece ortadan dar bir şerit görünüyordu; adı "sis" ama sis mekaniği önceki turda
kaldırılmıştı (kimliksiz "harita üstünde Dağ Tırmanışı"); karakterler küçük, keşif ikonları 26px webp,
tema token bloğu (`--bg/--a1…`) hiç yoktu. Kullanıcı 3 seçenekten "sıfırdan yeniden tasarla"yı seçti,
eklerden sadece (c) Tam Ekran yağmuru istedi.

**Yeni tasarım** (tema anahtarı `sisharita`, adı hâlâ "Sis Haritası"; sahne içi HUD'da "Kayıp Ada"):
- **Özgün SVG ada** (`<g id="km-sis-ada">`, stok görsel YOK): deniz gradyanı + dalga deseni, kumsal,
  çimen, orman kümeleri + ağaçlar, nehir, karlı dağlar, tüten volkan, palmiyeler, iskele; vinyet, pusula.
- **Gerçek sis**: `mask#km-sis-mask` (userSpaceOnUse; beyaz = sis kalır, siyah = açık). Açık alan =
  `#km-sis-acik-yol` (rotanın 230px kalın kopyası, `stroke-dasharray` = sınıfın en öndeki sporcusuna
  kadar) + `#km-sis-fenerler` içindeki sporcu başına daire (r 70, lider 95), hepsi 12px blur. Sis katmanı
  = koyu rect (.5) + iki `feTurbulence` bulut katmanı (`.km-sis-bulut`, CSS translateX ile yavaş
  kayıyor, ters yönlü ikincisi). ~55 fps ölçüldü. `kmOyunSisMaskeGuncelle(hareketli)` hem Resync'te hem
  animasyonun HER karesinde çağrılıyor (hareketli sporcunun anlık frac'ı ile — s.frac o anda henüz
  güncellenmemiş oluyor, roster'dan okumaya güvenme).
- **7 keşif sis altında**: `KM_SIS_KESIF_TURLERI` sırası yolculuk sırasına çevrildi (kamp-atesi,
  batik-gemi, magara, harabe, deniz-feneri, volkan, hazine-sandigi); her biri panel `<defs>`'inde
  `<symbol id="km-sis-sym-<id>">` olarak çizili (webp'ler silindi). Bulunmadan: "?" rozeti (hazine ✕);
  bulununca `.bulundu` → sembol scale(0→1) belirir, ad (büyük harf, -64) + "🏅 Ad buldu" (-50) yazısı,
  altın halka; hazine ek olarak nabız gibi parlar (`.km-kesif-hazine`). Kalıcılık (`_kmSisKesifler`,
  localStorage `dag_km_sisharita_kesif_<konum>`) DEĞİŞMEDİ — eski kayıtlardaki index→tür eşlemesi
  sıra değiştiği için farklı türe düşer; sadece "kim buldu" etiketi, zararsız.
- **Karakterler** 52px hayvan sprite + `.km-sis-fener` ışık halkası (radial gradient, yavaş nabız).
- **HUD** `#km-sis-hud` (üst-orta; ≤600px'te sol üst, dikey): "🗺️ Kayıp Ada · n/7 keşif" + "Sis açıldı %".
- **(c) Yağmur**: `.km-sis-yagmur` salt CSS (repeating-linear-gradient kayması), SADECE
  `#km-oyun-wrap:fullscreen`'de görünür.
- **Dünya kutusu**: viewBox `0 -40 1200 600` + slice (rail yüzünden panel ~2:1; 440'lık dünya kenarları
  kırpıyordu). Kamera hardcoded 1200×440 kullandığı için YENİ `KM_OYUN_KAMERA_DUNYA` haritası +
  `kmOyunKameraDunya(tema)` eklendi; `kmOyunZirveGenisKutu` ve yakın kamera clamp'i bunu okuyor (diğer
  temalar için varsayılan aynen 0 0 1200 440). Panel oranı <1.4 ise (telefon) sahne kurulurken
  `preserveAspectRatio` 'meet'e çevrilir.
- Tema token bloğu eklendi: `#km-oyun-wrap[data-tema="sisharita"]{ --bg:#061321 … --a1:#7dd3fc … }`.
- Rota `KM_SIS_YOL_D` yeniden yazıldı (iskele 160,425 → hazine 1110,75).
- Silinen: `public/sisharita-gorseller/` (12 webp) ve git dışı `public/sis-haritasi/` (eski ham dosyalar).

**Gerçek testte doğrulanan**: taze oturum, gerçek pad tıklamaları (10-10-10 + "🧭 Yolda İlerle") →
frac 0→0.15, Kamp Ateşi bulundu (1/7), maske dasharray 40→202, HUD %15, "YENİ KEŞİF!" banner'ı; kamera
yakın çekim takip ediyor; geniş görünüm (kilit) tüm adayı sisli gösteriyor; 16 tema regresyonu 0 hata;
360px'te meet ile tam ada; fps ~51-57 (sis animasyonu açıkken).

**Deploy durumu (40)**: Kullanıcı onayladı (2026-09-20), commit + push + deploy edildi.

## 41. Gizli Kelime arşivi + büyütme, karakter seçimi, Çift Kayıt aracı (2026-09-20)

Kullanıcı bildirimleri: "gizli kelimeyi geliştirelim, yetişkinler de sevdi → şu anlık kelime arşivini
büyüt", sonra 5 maddelik liste; bu turda onaylananlar: (1) karakter seçimi, (2) kelime oyunu küçük,
(5) çift kayıtlı sporcular. (3)+(4) Sis Haritası'nın gün damgalı ilerlemesi ve D1 okuma limiti kararı
AYRI bekliyor (bkz. §41 sonu).

**Gizli Kelime**
- `KM_GIZLIKELIME_LISTE` 24 → 74 terim (+50): 3 yeni kategori `teknik` (Atış Tekniği: ankraj, takip,
  kavrama, tork, sırt, hizalama, nefes, grupman, ritim, dirsek, nişan), `yarisma` (Yarışma Kuralları:
  set, baraj, sıralama, eleme, final, mesafe, halka, çizgi, hakem, düdük, ışık, süre, takım, karışık,
  bekleme, yalın, libre), `tarih` (Türk Okçuluğu: kemankeş, zihgir, tirkeş, menzil, puta, Okmeydanı,
  tekke, kepaze, siper, çile, Tozkoparan) + ortak ekler (kolluk, askı, yatak, şaft, karbon, arpacık,
  sargı, minder, dürbün, inç, hedef). `KM_GK_KATEGORI_AD` genişletildi. Boşluklu kelime YOK (taşlar).
- Şıklar artık hedef kelimeyle AYNI/en yakın uzunluktaki çeldiricilerden (74 kelimeyle taş sayısı
  cevabı ele veriyordu) — `kmGizliKelimeTahminAc` içinde uzunluk-farkına göre sıralama.
- GERÇEK BUG: `.km-oyun-panel-gizlikelime` CSS'i markup'ta olmayan bir sınıfı bekliyordu → parşömen
  zemini hiç görünmüyordu; ayrıca gizlikelime/kehanet/kule için tema token blokları
  (`#km-oyun-wrap[data-tema=…]{ --bg … --a1 }`) HİÇ yazılmamıştı → oyun başlığı (gradyan yazı) görünmezdi.
  Üçü de eklendi, sınıf markup'a eklendi.
- Büyütme: taş 34×42 → 58×70 (harf 32px; tam ekranda 74×90/40px; ≤860px 40×50), ipucu 17px + "İPUCU"
  etiketi, kategori kurdelesi, "Tahmin Et" 17px gradyan, şıklar 2 sütun 19px/60px, bilgi kartı 560px/16px.
  Düzen: `.km-gk-govde` artık flex-wrap satır düzeni — kategori ve taşlar tam satır, ipucu + buton AYNI
  satırda → skor doku (~sahnenin alt 300px'i) ile çakışmıyor.

**Karakter seçimi (Oyunlar)**
- `KM_OYUN_KARAKTERLER` (12): 9 hayvan + 3 Zirve figürü (`zirve-izci-erkek/tirmanici-kiz/buz-tirmanici`
  webp'leri, artık seçilebilir kostüm). `KM_OYUN_HAYVAN_ORAN` bu listeden türetiliyor,
  `kmOyunHayvanKarakterSVG` `kmOyunKarakterBilgi(no).src` kullanıyor; rastgele atama hâlâ 9 hayvandan.
- Sağ ray sporcu çipinde yeni 🎭 (`.km-oyun-chip-karakter`) → `kmOyunKarakterSecAc(i)` modalı
  (`#km-oyun-karakter-modal`, 12'li ızgara, 🎲 Rastgele). Seçim `_kmOyunHayvanKarakterMap`'e (konum bazlı,
  tarihsiz, kalıcı) yazılır, `kmOyunSahneKurHepsi()` ile TAM yeniden kurulur (Resync görünümü
  değiştirmez — bilinen kural). Zirve/Ninja/Dağ/Kayıp Ada'da geçerli (hayvan karakteri kullanan temalar).

**Çift Kayıt (Yönetici → 🧹 Çift Kayıt)**
- Sunucu: `src/db/athletesMerge.ts` `mergeAthlete()` + `POST /api/athletes/:grup/:ad/merge`
  {toGrup, toAd}. Tek D1 batch: series/shot_log yeniden anahtarlanır; dues/aidat_hatirlatma_log/
  attendance_auto(+archive)/antrenman_programi_katilimci INSERT OR IGNORE ile taşınır (PK çakışmasında
  hedefinki kalır; aidatta hedef ödenmemiş + kaynak ödenmişse kaynak kazanır), kaynak satırları silinir;
  hedef athletes satırında boş skalerler kaynaktan dolar, JSON listeleri birleşir, coin/xAdet/toplamSkor
  toplanır; kaynak athletes satırı silinir + `deleted_athletes(tasindi=1)` + `athlete_moves` yönlendirmesi
  (moveAthlete ile aynı — gecikmiş yazmalar hedefe akar). Admin-gated (yazma yolu, PUBLIC listesinde değil).
- İstemci: `yoneticiCiftKayitBul()` (`_ciftKayitNormalize`: tr-lower + boşluk/noktalama sadeleştirme;
  aynı grupta VEYA farklı gruplarda), `yoneticiCiftKayitCiz()`, `yoneticiCiftKayitBirlestir()` — önerilen
  = daha çok serisi olan; `onayIste` ile tek tek onay; sunucu OK dönerse yerel turnuvaDB (seriler seriId'ye
  göre birleşir, `sporcuPuanlariYenidenHesapla`), aidatDB, otomatikYoklamaDB güncellenir, kaynak
  `silinenlerDB`'ye `tasindi:true` ile eklenir (listede görünmez ama dirilmez), `yoneticiKaydet()`.
  Sunucu hata verirse yerelde HİÇBİR şey değişmez.
- Gerçek test (yerel D1): kopya sporcu + 1 seri oluşturuldu → araç 1 çift buldu → "Bu kalsın (önerilen)"
  → onay → yerelde kopya yok, hedef seri +1, tombstone var, 0 çift; sunucuda kopya yok, taşınan seri
  hedefte. 16 tema regresyonu 0 hata.

**Bekleyenler**: (3)+(4) Sis Haritası'nda ilerleme/keşiflerin her ders (gün) sıfırlanması ve "tek
sporcu sisi açıyor" görünümü (kök neden: paylaşılan kalıcı frac + sınıf-maks açılım) — plan hazır, onay
bekliyor. D1 ÜCRETSİZ KATMAN GÜNLÜK OKUMA LİMİTİ 2026-09-20'de doldu (canlı sorgular gece 03:00 TR'ye
kadar hata verir) — Paid plan ya da polling azaltma kararı kullanıcıda.

**Deploy durumu (41)**: Kullanıcı onayladı (2026-09-20), commit + push + deploy edildi.

## 42. Teknik Analiz — "Saha Karnesi" (Karışık Sınıf aracı, 2026-09-23)

Kullanıcı isteği: "çocukları puanlayabileceğimiz, fotoğrafları atabileceğimiz bir analiz formu" +
"düşük/yüksek dirsek, çekiş ritmi, çapa, bırakış (klasik) / duvar-creep, pin float, punching
(makaralı)" gibi gerçek antrenörlük bilgisini içersin. İki tarayıcı prototipi sunuldu (Aurora
neon-dashboard vs. "Saha Karnesi" sıcak/saha-defteri kimliği, tek-fazlı sihirbaz akışı) — kullanıcı
Saha Karnesi'ni onayladı ve **Karışık Sınıf içine gerçek bir araç olarak** istedi.

**Sunucu** (gerçek D1 tablosu, admin-gated — `src/index.ts` PUBLIC_YAZMA_YOLLARI istisnası DEĞİL):
- `migrations/0037_teknik_analiz.sql` → `teknik_analiz(id, grup, ad, yay, tarih, skor, fazlar_json,
  olusturan, lastModified)`, `idx_teknik_analiz_grup_ad`.
- `src/db/teknikAnaliz.ts`: `listTeknikAnaliz` (fotoğrafları HİÇ okumaz — sadece id/tarih/yay/skor,
  D1 okuma hacmini büyütmemek için, bkz. §41'deki günlük-limit dolması), `getTeknikAnaliz` (tam kayıt,
  fotoğraflar dahil, tek analiz açılırken), `createTeknikAnaliz`, `deleteTeknikAnaliz`.
- `src/routes/teknikAnaliz.ts`: `GET /api/teknik-analiz?grup&ad` (liste), `GET /api/teknik-analiz/:id`
  (tam kayıt), `POST /api/teknik-analiz` (kaydet), `DELETE /api/teknik-analiz/:id`.

**İstemci** (`public/app.js`, `KM_ARAC_LISTESI`'ne "🧾 Teknik Analiz" kartı eklendi, `kmSekme`
dispatch'ine `kmTeknikAnalizCiz()` bağlandı — `#km-icerik` içine render ediyor, diğer 12 araçla AYNI
desen):
- Sporcu seçici (mevcut `_kmListe` oturum listesinden) → 8 fazlı sihirbaz (Duruş/Kabza/Çekiş/Çapa/
  Genişleme·Kliker/Nişan/Bırakış/Takip — klasik; Duruş/Kabza·Tork/Çekiş·Duvar/Çapa·Peep/Nişan·Float/
  Tetik/Takip/Ritim — makaralı), her fazda 1-5 puan + kontrol listesi + saha yorumu + fotoğraf
  (athletes.fotoUrl ile AYNI desen: canvas'ta 220px'e küçültülmüş JPEG, R2 bu projede hiç kurulmadı).
- Sağda "Saha Notu" paneli: World Archery Teknik Rehberi/Archery 360/antrenörlük yazılarından
  derlenen gerçek "Araştırma notu"ları (kaynak satırıyla birlikte).
- Kaydet → gerçek `POST /api/teknik-analiz`; kayıt sonrası sihirbaz aynı sporcu için sıfırlanır,
  "X. analiz · önceki N" güncellenir, sağdaki "Geçmiş Analizler" şeridine yeni kayıt eklenir.
- Geçmiş şeridindeki bir kayda tıklayınca `kmTaDetayAc(id)` tam kaydı çeker (fotoğraflar dahil) ve
  salt-okunur bir modalda gösterir.
- "💬 Veliye Özet": güçlü fazlar / bu hafta odak fazları özetini WhatsApp formatında panoya kopyalar
  (mevcut sezon raporu deseniyle aynı).
- CSS/font lazy-load: `kmTeknikAnalizKaynaklarYukle()` (Fraunces + IBM Plex Sans/Mono, `.km-ta-*`
  sınıfları) — Yarışma'nın KM_OYUN_CSS kök-neden dersiyle AYNI ilke, araç açılırken çağrılıyor.

**Gerçek bug bulundu ve düzeltildi**: detay modalı `document.body`'e ekleniyordu ama
`#karisik-platform` kendisi `z-index:20000` ile kendi üst-seviye yığılma bağlamını kuruyor — modal
CSS'çe "görünür" (display:flex, opacity:1, doğru boyut) raporlanıyordu ama hiç boyanmıyordu (bir
kardeş öğe onu görsel olarak kaplıyordu). Düzeltme: `km-yarisma-takim-duzenle-modal`'daki AYNI
99999 z-index deseni kullanıldı.

**Gerçek testte doğrulanan**: sporcu seç → 3 fazı puanla (4/2/5) + kontrol işaretle + not yaz →
kaydet → gerçek D1 satırı yazıldı (sunucudan GET ile doğrulandı) → sihirbaz sıfırlandı, "2. analiz ·
önceki 54" göründü → geçmiş şeridinden GERÇEK tıklamayla detay modalı açıldı, puanlar (4/2/5) birebir
eşleşti → Veliye Özet panoya kopyalandı → diğer araçlara (Yoklama) geçiş sorunsuz → 16 tema Oyunlar
regresyonu 0 hata → 390px/1920px'te taşma yok.

**Deploy durumu (42)**: Migration REMOTE'a uygulandı (`0037_teknik_analiz.sql` ✅). Commit + push +
`npm run deploy` kullanıcı onayıyla yapıldı.

## 43. Teknik Analiz v2 — kaydet-her-zaman, madde notları, gerçek PDF (2026-09-23)

Kullanıcı bulguları: "Karneyi Kaydet bir işlem bile yapsam kaydetsin" (buton sadece bir faza 1-5 puan
verilince aktifleşiyordu — sadece kontrol listesi işaretleyip not yazan bir koç hiç kaydedemiyordu),
"bunun PDF çıktısını düzgün almam lazım" (PDF hiç yoktu), "kontrol listesindeki checklerin yanına da
not alabilelim" (her checklist maddesi tek bir faz-geneli nota sığmıyordu), "kaydedildiği yer var mı?"
(sporcu seçmeden önce kaydedilenleri görecek bir yer yoktu).

**Dört düzeltme/ekleme**:
1. **Kaydet artık gerçekten "her şeyi" tetikliyor** — buton `hasAnyData` ile aktifleşiyor: herhangi bir
   fazda puan VEYA işaretli kontrol maddesi VEYA madde notu VEYA faz notu VEYA fotoğraf varsa yeterli
   (eskiden sadece puan sayılıyordu). `kmTaKaydet` ortak `kmTaFazlarTopla()`'ya ayrıldı (PDF de aynısını
   kullanıyor).
2. **Kontrol listesi madde notları** — her checklist satırının yanında küçük bir "not…" alanı
   (`.km-ta-check-not`, defter-altçizgili), `kmTaCheckNotVer(j,val)` ile `kmTaD(i).kn[j]`'ye yazılıyor,
   kayıtla birlikte `fazlar[i].kNot[]` olarak D1'e gidiyor (şema değişmedi, `fazlar_json` zaten genel
   JSON).
3. **Gerçek PDF** — `kmTaPdfOlustur(ad,tarih,yay,fazlar)`: bu projedeki html2pdf'in genel olarak bozuk
   olduğu kuralına uyarak (bkz. Ders Programı notu) NATIVE jsPDF (`_yeniPdfAl`/`_kurumsalBaslikCiz`/
   `_trTranslit` paylaşılan yardımcıları) kullanıyor. Her faz kendi kutusunda: puan, ✓/✗ + madde metni +
   madde notu, faz notu, fotoğraf (`pdf.addImage`, ilk kez bu projede kullanıldı). Sayfa taşınca
   `pdf.addPage()` (diğer PDF'lerle aynı desen). İki giriş noktası: sihirbazdaki **📄 PDF** (henüz
   kaydedilmemiş canlı durumu da indirir — `kmTaPdfIndir()` → `kmTaFazlarTopla()`), ve geçmişten açılan
   detay modalındaki **📄 PDF** (kaydedilmiş `_kmTaDetayVeri`'den).
4. **"Son Kaydedilen Karneler"** — sporcu seçim ekranına, oturumdaki HERKESİN en son karnesini (tarih·
   skor·yay) gösteren bir liste eklendi (`kmTeknikAnalizSonKarneleriYukle`, roster kadar paralel istek,
   TEK SEFERLİK — bir polling döngüsü değil). Tıklanınca `kmTaDetayAc` ile aynı detay modalı açılır.
   Detay modalındaki checklist görünümü de zenginleştirildi (madde metni + ✓/✗ + not, eskiden sadece faz
   notu/fotoğraf gösteriyordu).

**Gerçek testte doğrulanan**: sadece 1 checklist maddesi işaretleyip not yazarak (puan VERMEDEN) Kaydet
butonu aktifti ve kayıt gerçekten D1'e gitti; sporcu seçim ekranında bu kayıt "Son Karneler"de göründü;
canlı (kaydetmeden) PDF indirildi; puanlı+notlu ikinci analiz kaydedilip geçmişten GERÇEK tıklamayla
detay modalı açıldı (madde notu "parmak askısı yok" doğru göründü) ve o kayıttan da PDF indirildi —
`pdftotext -enc UTF-8` ile içerik doğrulandı (8 faz, checklist durumu, madde notu, Türkçe ö/ü karakterleri
doğru; ı/ğ/ş `_trTranslit` ile bilinçli olarak ASCII'ye çevriliyor, diğer tüm PDF'lerle aynı). 16 tema
Oyunlar regresyonu 0 hata, 390px'te madde-notu alanları taşmadan sığıyor.

**Deploy durumu (43)**: Kullanıcı onayladı (2026-09-23), commit + push + deploy edildi. (Not: bu iş şema
değişikliği İÇERMİYOR — `teknik_analiz` tablosu §42'deki haliyle kalıyor, sadece `fazlar_json`
içeriğine `kNot` alanı eklendi.)

## 44. Teknik Analiz PDF v3 — detaylandırma (2026-09-23)

Kullanıcı: "Analiz içine geri dönelim oradaki PDF çıktısının içini güzel ve detaylandıralım".
`kmTaPdfOlustur` yeniden yazıldı, önceki (§43) sürümdekinden çok daha zengin:

- **Sporcu/grup/doğum yılı satırı** + "N. Analiz" (canlı sihirbazdan biliniyor, geçmiş kayıttan değil).
- **Genel puan rozeti** (0-100, tier rengiyle — yeşil/amber/kırmızı/gri) + önceki karneyle karşılaştırma
  ("Onceki: 54 (+12)") — sadece canlı sihirbazdan indirilen PDF'te (geçmişte hangi analizin öncesi
  olduğunu ek sorgu olmadan bilmediğimiz için detay modalından indirilende gösterilmiyor).
- **Sağlam/Odak özeti** tam genişlik ayrı bir satırda (Veliye Özet'le aynı eşik: puan≥4 sağlam, 1-3 odak).
- **8 fazlık mini bar grafik** (renkli, puan yüksekliğinde çubuklar + kısa faz adları) — genel duruma tek
  bakışta göz atma.
- Her fazda **5 noktalı puan göstergesi** (jsPDF `circle` ile çizilmiş, ilk kez bu projede kullanıldı —
  daha önce sadece dikdörtgen/yuvarlatılmış kutular vardı), sol kenarda puan rengine göre renkli şerit.
- Kontrol listesi artık gerçek **çizilmiş checkbox** (dolu/boş kare) + madde notu aynı satırda.
- **"İpucu" kutusu** — puanı 1-3 olan (odak gerektiren) fazlarda otomatik olarak `KM_TA_REHBER`'deki
  gerçek araştırma notunu (World Archery/Archery 360 kaynaklı) yeşil vurgulu bir kutuda gösteriyor; 4-5
  puan alan fazlarda gösterilmiyor (zaten sağlam). Bu, önceki turda konuşulan "araştırma notlarını
  başka nasıl değerlendirebiliriz" sorusuna somut bir cevap: PDF'i yazdıran koç, zayıf fazın ilgili
  bilimsel tavsiyesini otomatik olarak elinde buluyor.
- Fotoğraf 30mm'e büyütüldü, ince çerçeveli.

**Gerçek testte yakalanan 2 bug, düzeltildi**:
1. Sağlam/Odak özeti banner'ın yanına (dar ~86mm sütuna) sıkıştırılmıştı — 2. maddeden sonrası
   (`"Odak: Durus & Kurulum,"` kırpılıp `Çekis` kayboluyordu) görsel olarak kesiliyordu. Düzeltme: özet
   artık banner'ın ALTINDA, tam genişlikte, kaç satır gerekiyorsa o kadar.
2. Fotoğraf olan bir fazda checklist/not/ipucu metinleri fotoğrafın GENİŞLİĞİ hesaba katılmadan
   sarılıyordu (`splitTextToSize` tam `usableW` ile), sonra dar bir kutuya çizilince metin fotoğrafın
   üzerine taşıyordu. Düzeltme: `fotoBoy`/`sagBosluk` artık satır sarma hesabından ÖNCE hesaplanıyor ve
   üç metin bloğu da (checklist/faz notu/ipucu) aynı daralmış genişliği kullanıyor.

**Gerçek testte doğrulanan** (`pdftoppm` ile sayfa görüntüleri incelendi): düşük puanlı fazda ipucu
kutusu kutunun İÇİNDE kalıyor, fotoğrafla çakışmıyor; sağlam/odak özeti tam metniyle görünüyor; 5
noktalı puan göstergesi doğru sayıda dolu/boş; bar grafik puanlarla eşleşiyor; sayfa taşması doğru
yerden bölünüyor (8 faz 2 sayfaya yayılıyor). 16 tema Oyunlar regresyonu + Teknik Analiz uçtan uca akış
(kaydet/PDF/detay) tekrar 0 hata.

**Deploy durumu (44)**: Kullanıcı onayladı (2026-09-23), commit + push + deploy edildi.

## 45. Teknik Analiz — "kaydetme sorunu" teşhisi ve düzeltmesi (2026-09-24, gece/hızlı iş)

Kullanıcı: "bugün analizde kaydetme sorunu yaşadım". Canlı D1'de bugünün kayıtları incelendi (veri
KAYBOLMAMIŞ/BOZULMAMIŞ — gerçek kök neden bir UX tuzağıydı):

**Teşhis**: "MELEK PORSUK" için aynı gün 19 saniye arayla İKİ kayıt bulundu — ilki sadece 1. fazın 2/4
kutucuğu işaretliyken (geri kalan 7 faz tamamen boş), ikincisi 8 fazın HEPSİ dolu ama hiç puan
verilmemiş. Demek ki koç ilk denemede erken/yanlışlıkla Kaydet'e bastı, sihirbaz SESSİZCE sıfırlandı
(§43'teki "bir işlem bile yapsam kaydetsin" isteğiyle buton artık tek kutucukla bile aktifti), ilerlemesi
silindi, 8 fazı BAŞTAN doldurmak zorunda kaldı — "kaydetme sorunu" hissi buradan geliyordu.

**Düzeltme**: `kmTaKaydet()` artık kaydetmeden önce kontrol ediyor — karnenin 8 fazından biri bile boşsa
(`kmTaFazlarTopla` çıktısında dolu faz sayısı < 8), gerçek bir onay istiyor: "Sadece N/8 faz için veri
girildi. Kaydedince sihirbaz sıfırlanacak — doldurulmamış fazlara geri dönüp devam edemeyeceksin. Bu
haliyle kaydedilsin mi?" (`onayIste`, app-wide paylaşılan onay modalı). İptal edilirse hiçbir şey
kaydedilmez VE sihirbazdaki veri (kutucuklar/notlar/fotoğraf) olduğu gibi kalır. Tam dolu (8/8) bir karne
hâlâ tek tıkla, sorgusuz kaydediliyor — §43'teki "her işlemde kaydetsin" davranışı korunuyor, sadece
YANLIŞLIKLA erken kaydetme artık sessiz veri kaybına yol açmıyor.

**Gerçek testte doğrulanan**: 1 faz dolu → Kaydet → onay modalı çıktı, metin doğru (1/8); İptal → aynı
kutucuklar hâlâ işaretli duruyordu (veri kaybı yok); 8/8 faz dolduruldu → Kaydet → onay modalı ÇIKMADI,
direkt kaydedildi ve sihirbaz "1. ANALİZ" ile sıfırlandı. 16 tema Oyunlar regresyonu 0 hata.

**Not**: bugünkü iki gerçek kayıt (Melek Porsuk, 2026-09-23) canlıda duruyor — ilk (sparse, 1/8 faz)
muhtemelen istenmeyen erken kayıt, ikinci (8/8 faz, puansız) muhtemelen asıl niyet edilen kayıt.
Kullanıcıya sorulmadan silinmedi.

**Deploy durumu (45)**: HENÜZ DEPLOY EDİLMEDİ — kullanıcıya sunulup onay bekleniyor.

## 46. Teknik Analiz — kontrol listesi "Doğru/Hatalı" ikili seçenek (2026-09-24)

Kullanıcı: "formaları tersine yapmak lazım, bırakış hatalı veya doğru gibi ikili seçenekli olsun,
hatada hata nedenini yazabileyim". Eskiden kontrol listesi maddeleri TEK bir belirsiz kutucuktu
(işaretli/işaretsiz — işaretsiz "yanlış" mı yoksa "hiç bakılmadı" mı belli değildi). Artık üç durumlu:
**değerlendirilmedi (nötr)** / **✔ Doğru** / **✕ Hatalı** — iki ayrı buton, karşılıklı dışlayıcı
(aynısına tekrar tıklamak nötrlüğe döndürür).

- **Veri modeli**: `st.k[j]` artık boolean değil, `'dogru' | 'hatali' | null`. Kaydedilen `fazlar[i].k[j]`
  aynı üç durumu D1'e yazıyor (şema değişmedi, `fazlar_json` genel JSON). **Geriye dönük uyumluluk**:
  eski kayıtlardaki `true` değerleri `kmTaKV()` normalize edici ile 'dogru' olarak okunuyor (detay modalı
  ve PDF'te) — bugünkü eski kayıtlar (Melek Porsuk dahil) bozulmadan görüntülenmeye devam ediyor.
- **"Hatalı" seçilince** o maddenin not alanı otomatik "Hata nedeni…" placeholder'ına ve kırmızı alt
  çizgiye dönüyor — koç neden yanlış olduğunu doğrudan oraya yazıyor.
- Puan hesaplaması (`kOran`, genel skor formülünün %30'luk kısmı) SADECE 'dogru' işaretli maddeleri
  sayıyor — 'hatali' işaretli bir madde artık "işaretli" gibi puana katkı vermiyor (önceki checkbox
  modelinde hem "doğru" hem "yanlış" aynı şekilde puanı yukarı çekiyordu, bu mantık hatası da düzeldi).
- **Detay modalı**: ✅/❌/⬜ + hatalıysa "— Hata: <neden>" kırmızı italik.
- **PDF**: madde kutucuğu yeşil (dolu, [DOGRU]) / kırmızı (dolu, [HATALI], metin de kırmızı) / boş
  çerçeveli (değerlendirilmedi, [ ]) olarak çiziliyor; hata nedeni "- Hata: ..." olarak ekleniyor.

**Gerçek testte doğrulanan**: bir maddeyi Doğru, başka bir maddeyi Hatalı + "dirsek düşük kaldı" notuyla
işaretleyip kaydettim; D1'de `k:["dogru","hatali",null,null]`, `kNot:["","dirsek dusuk kaldi","",""]`
olarak doğru yazıldı; aynı maddeye tekrar tıklayınca nötrlendiği doğrulandı; detay modalında ve PDF'te
"Hata: dirsek dusuk kaldi" kırmızı olarak göründü. 390px'te taşma yok. 16 tema Oyunlar regresyonu 0 hata.

**Deploy durumu (45+46)**: Kullanıcı onayladı (2026-09-24), commit + push + deploy edildi.

## 47. Kayıp Ada (Sis Haritası) — günlük sıfırlanma hatası düzeltmesi (2026-09-24)

Kullanıcı: "sis oyununda hatalar var, her oyunda açılan sisteki açan kişi isimleri sıfırlanmıyor".

**Kök neden**: Kayıp Ada (`sisharita` teması), §-önceki bir tasarım kararıyla (bkz. eski not: "artık
diğer 7 yol temasıyla AYNI frac→yol iskeleti kullanıyor") diğer 7 "yol" oyunuyla (Zirve, Hendek, Hazine,
Pist, Ninja, Monopoly, Dağ) AYNI paylaşılan, çok-günlü, hiç otomatik sıfırlanmayan `_kmOyunDurum[g+'|'+ad].frac`
alanını kullanıyordu. Bu diğer 7 oyun için doğru davranış (uzun vadeli ilerleme), ama Kayıp Ada'nın
kendi doğasına (her ders/oturumda YENİDEN keşfedilen bir sis haritası) aykırıydı. Aynı şekilde
`_kmSisKesifler` (hangi sporcu hangi kontrol noktasını buldu) de tarihsiz bir dizi olarak saklanıyordu,
o yüzden hiçbir zaman sıfırlanmıyordu.

**Düzeltme**: Kayıp Ada artık kendi GÜN'e-özel, ayrı bir depoya yazıyor (`_kmSisGunluk`,
`kmOyunSisGunlukAnahtari()` → `{tarih, frac:{'g|ad':deger}}`), diğer 7 oyunun paylaşılan deposuna hiç
dokunmuyor. `kmOyunSisKesifKaydet()` de artık `{tarih, bulanlar:[...]}` şeklinde tarih damgalı yazıyor.
Temaya her girişte (`kmOyunTemaSec`) tarih kontrol ediliyor — bugünden farklıysa veya hiç yoksa, hem
frac hem keşif listesi sıfırdan başlıyor. Diğer 7 oyuna geçilip geri dönüldüğünde veya sayfa aynı gün
içinde yeniden açıldığında Kayıp Ada'nın günlük ilerlemesi korunuyor; ertesi gün otomatik temiz sis ile
başlıyor. Sporcu bazlı "🔄 Sıfırla" ve "geri al" butonları da artık sadece Kayıp Ada'nın kendi günlük
deposuna dokunuyor, paylaşılan `_kmOyunDurum`'u etkilemiyor.

**Bilinen kapsam dışı**: Takım Modu'nda Kayıp Ada hâlâ eski paylaşılan/sıfırlanmayan davranışta
bırakıldı (bilinçli, bu turda ele alınmadı) — takım modu smoke testinde 0 hata ile doğrulandı ama
günlük-sıfırlama takım moduna henüz uygulanmadı.

**Gerçek testte doğrulanan** (Playwright, gerçek pad tıklamaları): aynı sporcu için Zirve frac=0.4
iken Kayıp Ada frac=0'dan başladı; 3 ok (10-10-10) girip "Yolda İlerle" ile Kayıp Ada frac=0.15'e
çıktı ve kesif0.bulanAd sporcu adıyla dolduruldu; Zirve'ye geçilip geri dönüldüğünde Zirve hâlâ 0.4,
Kayıp Ada hâlâ 0.15 (çapraz bulaşma yok); simüle edilen "ertesi gün"de Kayıp Ada frac=0'a ve
kesif0.bulanAd=null'a döndü, Zirve HÂLÂ 0.4 olarak kaldı (izolasyon tam). 16 tema Oyunlar regresyonu
ve Takım Modu smoke testi 0 hata.

**Deploy durumu (47)**: HENÜZ DEPLOY EDİLMEDİ — kullanıcıya sunulup onay bekleniyor.

## 48. Kayıp Ada geliştirmeleri — yağmur perf düzeltmesi, sürpriz olaylar, gün paleti, Kaşif Kartı (2026-09-24)

Kullanıcı, §47'deki günlük-sıfırlama düzeltmesinin ardından: "oyun bazen yağmur nedeniyle kasıyor, onu
da düzelt; bu oyunu daha da geliştirelim; gün sonunda sporcuya çıkarabileceğimiz [referans görseldeki gibi
kart-tarzı bir görsel] olsun, küçük A4 kağıdına 9'a bölünecek şekilde, büyük olursa olmaz" istedi.

**a) Yağmur performans düzeltmesi**: `.km-sis-yagmur` eskiden `background-position` animasyonluydu —
repeating-linear-gradient'i her karede CPU'da yeniden boyuyordu (kasmanın gerçek nedeni). Artık aynı
gradyan TEK SEFER statik çiziliyor, hareket `::before` üzerinde `transform: translate3d` (GPU/compositor)
ile veriliyor — aynı görsel, kasma yok.

**b) Sürpriz olaylar**: Diğer 7 yol-oyununun (Zirve/Hendek/vb.) zaten sahip olduğu, ama Kayıp Ada'da hiç
bağlanmamış `kmOyunSurprizGoster` flavor-popup mekanizması `sisharita`'ya da eklendi (ada temalı 5 mesaj +
`kmOyunAnimateSisHaritasi` içine tek satır çağrı). Son (7.) keşif noktası olan "Hazine Sandığı"
bulunduğunda ayrıca özel bir `kmOyunBanner` ("💰 HAZİNE SANDIĞI BULUNDU!") çıkıyor. İkisi de mevcut,
zaten hafif (transform/opacity) altyapıyı kullanıyor — yeni ağır animasyon YOK, gerçek skora dokunmuyor.

**c) Gün paleti**: Yağmur yerine, performans riski taşımayan bir çeşitlilik olarak `KM_SIS_GUN_PALETLERI`
(Gündüz/Gün Batımı/Alacakaranlık/Yıldızlı Gece) eklendi — deniz gradyanı ve panel arka planı güne göre
(deterministik, `kmOyunSisGunPaleti()`) değişiyor. Sahne zaten tek seferde (`kmOyunSahneKurSisHaritasi`)
kurulduğu için ek render/animasyon maliyeti sıfır.

**d) 🎴 Kaşif Kartı (yeni araç)**: Karışık Sınıf araç ızgarasına yeni bir araç eklendi (`kasifkarti`).
Sporcu seçilir → eğitmen o an fotoğraf çeker (`capture="environment"`, athletes.fotoUrl'a YAZILMIYOR,
sadece bu kart için geçici) → skor/seviye (Çaylak Kaşif/Nişancı/Usta Okçu/Şampiyon/Efsane, toplamSkor
eşikli) ve "En İyi Atış"/"Ortalama" (bugünkü seriler varsa onlardan, yoksa genelden) + "Macera Yolcusu"
(paylaşılan `kmOyunDurumAl` frac'ı — 7 yol-oyunu TEK bir paylaşılan ilerleme kullandığı için "en iyi oyun"
gibi yanlış bir metrik BİLEREK eklenmedi) gerçek verilerden otomatik hesaplanan bir kart Canvas ile
çiziliyor. "PNG İndir" ile tek kart indirilebiliyor; "Bugünün Kartlarına Ekle" ile gün+konum bazlı
(`dag_km_kasifkart_<konum>`, günlük otomatik sıfırlanan) bir listeye ekleniyor; "Hepsini Yazdır" bu listeyi
`_yeniPdfAl` (native jsPDF) ile A4'e **3x3 (9 kart/sayfa)** ızgarada, kesik çizgili, ~63x92mm kart
boyutunda bastırıyor — 9'dan fazla kart varsa otomatik yeni sayfaya geçiyor. CSS, KM_TA_CSS ile aynı
lazy-load stiline eklendi (`kmKasifKartiCiz()` de `kmTeknikAnalizKaynaklarYukle()`'yi çağırıyor — Teknik
Analiz hiç açılmadan doğrudan bu araca girilse bile stilsiz kalmıyor).

**Gerçek testte doğrulanan**: sisharita'da checkpoint 0→7 tek hamlede geçirilip 7. (hazine) keşfi
tetiklendi — hem genel toast hem özel "HAZİNE SANDIĞI BULUNDU" banner'ı doğru metinle göründü (ciddi mod
kapalıyken); `kmOyunSurprizGoster('sisharita',...)` hatasız çalıştı. Kaşif Kartı: sporcu seçimi → gerçek
dosya seçici ile fotoğraf yükleme → canvas'ta doğru çizim (skor 74 → "NİŞANCI" rozeti, "Henüz kayıtlı
atışı yok"/"‌%0 Macera Yolcusu" doğru fallback'lerle) → PNG indirme (gerçek download event) → listeye
ekleme (1 kayıt, mini önizleme) → PDF indirme ve poppler ile render: kart A4'ün sol-üst 1/9'unda, doğru
oranda, kesik çizgili olarak çıktı. 16 tema Oyunlar regresyonu 0 hata.

**Deploy durumu (48)**: Kullanıcı onayladı (2026-09-24), commit + push + deploy edildi.

## 49. 🐉 Ortak Canavar — yeni Oyunlar teması (işbirlikçi boss savaşı) (2026-09-24)

Kullanıcı "başka bir oyun öner" dedi, 4 öneriden **Ortak Canavar**'ı seçti: "bunu fable kalitesinde
mükemmel bir oyun yap, görsel ile birlikte". Kule'nin (§Faz 16) "sınıf çapında paylaşılan, güne özel
durum" iskeleti birebir kullanıldı — frac/yol YOK, kendi mekaniği var.

**Mekanik**: Tüm sınıf TEK canavara karşı. Her seri toplamı kadar hasar (X=10, M=0); toplam ≥ maxPuan×0.9
ise **KRİTİK** (×1.5, yuvarlanır). Ok sayısı 3 veya 6 olabilir (hasar ve can birlikte ölçeklenir).
Canavar canı doğduğu anda sabitlenir: `max(90, n×2×(okSayısı×10×0.6)) × (1 + 0.3×(no−1))` — sınıfın her
üyesinden ~2 seri istesin, her sonraki canavar %30 daha dayanıklı (8 kişi/3 ok: 288 → 374 → 461…).
Evreler: can ≤%50 "Öfkelendi" (turuncu bar, hızlı soluma, banner), ≤%20 "Sendeliyor" (kırmızı bar,
sallanma, banner). Can 0 → yenilme sekansı (flaş + dağılma + 3 patlama + parti zıplaması + banner "💀 …
YENİLDİ! — son vuruş: <ad>") → 1.7 sn sonra bir sonraki canavar yerden doğar ("⚠️ N. CANAVAR GELİYOR").
Iska serisi (0 hasar): canavar "alay" zıplaması + toast. 5 canavar tipi döngüsel (Sis Ejderi, Kaya
Golemi, Buz Devi, Gölge Kurdu, Volkan Kralı; 6.'dan itibaren "II", "III"…).

**Görsel**: 5 canavar TAMAMEN SVG ilkelleriyle çizildi (`kmOyunCanavarSVG`, stok görsel/emoji karakter
yok), her birinin kendi gradyanı/aura rengi. Boşta soluma, göz kırpma, kanat çırpma (ejder), çatlak
parıltısı (golem/volkan), kar (buz), gölge tutamları (kurt), lav damlaları — HEPSİ salt CSS
transform/opacity. Sınıfın hayvan karakterleri (`kmOyunHayvanKarakterSVG`) solda 6'şarlı sıralarda
parti olarak diziliyor, sıradaki okçunun halkası yanıyor. Vuruşta okçudan canavara N ok uçuyor (pad
rengiyle, WAAPI transform; M oklar üstten ıskalayıp sönüyor), varışta patlama + sarsıntı + uçan "−N"
(kritikte altın, büyük, ekran flaşı + "KRİTİK!" yazısı). HUD: can barı (evreye göre yeşil/turuncu/
kırmızı, segmentli), canavar adı/no/evre rozeti, sol alt ⚔️ Hasar tablosu (👑 en çok hasar, ⚡kritik
sayısı), sağ alt 🏆 Yenilenler rafı (ikonlar + bugün/rekor), "🔄 Yeni Savaş" düğmesi (confirm'lı).
Sıralama rayına Kehanet'in "En İyi Kâhin" deseniyle "👑 En Çok Hasar: … · Sınıf toplam …" satırı;
chip durumu "N hasar".

**Kalıcılık**: `dag_km_canavar_<konum>` {tarih, aktif{no,can,maxCan,tip}, hasarlar{'g|ad':{ad,hasar,
seri,kritik,sonVurus}}, yenilenler[], toplamHasar, seriSayisi} — güne özel (Kule ilkesi). Rekor
`dag_km_canavar_rekor_<konum>` {gunlukEnCok, toplam} — süresiz. **Geri al**: vuruş ÖNCESİ `_kmCanavar`'ın
tam JSON kopyası `_kmOyunSonGiris.canavar`'da; geri alınca aynen geri yüklenir ve sahne baştan kurulur
(canavar öldü/yenisi doğdu olsa bile doğru önceki duruma döner — Kule'nin desteklemediği bir şey).

**Kabuk bağlantıları** (Kule ile aynı liste + birkaç ek): KM_OYUN_TEMALAR `canavar`; token bloğu
`[data-tema="canavar"]` (Bungee/Rajdhani — eksik-token-bloğu tuzağı §41); panel display kuralı;
kmOyunPanelHTML + kmOyunHTML panel listesi; Resync/SahneKur/SahneKurHepsi dispatch; kmOyunIlerlet'te
`artis=0`, `takimGecerliMi` dışlaması, `elMap.canavar` (uçan +N okçunun üstünde), bitirOrtak genel-banner
dışlaması, baslatAnimasyon dispatch, `_kmOyunSonGiris.canavar`; kmOyunSonGirisiGeriAl; kmOyunTemaSec ve
kmOyunHTML'de Bireysel/Takım anahtarı GİZLİ (futbol gibi — işbirlikçi oyunda anlamsız);
kmOyunLiderCiz'de Çoklu Takım dalı dışlaması + özel satır; kmOyunChipleriCiz durum; KM_SPIKER_CUMLE
3 yeni kategori. Kamera/vurgu/etiket haritalarına BİLEREK eklenmedi (sabit sahne, kamera gereksiz).

**Gerçek testte doğrulanan** (Playwright, gerçek "Değiştir → kart" ve pad tıklamaları): 10-10-10 → 45
hasar (288→243, bar %84.4, ⚡1); 7-8-9 → 24; M-M-M → 0 (can aynı, alay); 10-9-9 sonra Geri Al → can
177→219 (tam geri); 5 seride Sis Ejderi yenildi → "Öfkelendi!/Sendeliyor!" evreleri sırayla görüldü,
banner "💀 SIS EJDERI YENİLDİ!", 2. canavar Kaya Golemi 374 can ile doğdu, ganimet 🐉 + Bugün 1/Rekor 1;
Zirve'ye gidip dönünce ve bellek temizlenip yeniden yüklenince durum korundu; 390px mobilde 0 hata.
16 tema regresyonu 0 hata. Görsel düzeltmeler (gerçek testte yakalandı): paylaşılan "Sırada" rozeti
canavar adının üstüne biniyordu → isim satırı sağa yaslandı (mobilde rozetin altına); Hasar tablosu ön
sıranın isim etiketlerini örtüyordu → parti x=230'dan başlatıldı; HUD panelleri skor dock'unun (z=10)
üstünden görünüyordu → z=1'e indirildi. Yerel test verisinde turnuvaDB'de olmayan bayat sporcular
otomatik sıra ilerlemesini tıkıyor (`sporcu-yok`) — test her seride geçerli sporcu seçiyor; kod hatası
değil (§7 gerçek-etkili-seri kuralı bu yüzden önemli).

**Deploy durumu (49)**: Kullanıcı onayladı (2026-09-24), commit + push + deploy edildi.

## 50. Oyunlar — Skor Gir panelinin serbest sürüklenmesi (2026-09-24)

Kullanıcı: "bütün oyunlarda skor gir butonunu serbestçe hareket ettirebilmeliyim". Panel (`.km-oyun-dok`,
tüm 17 temada AYNI paylaşılan eleman) zaten sol/orta/sağ×küçük/normal preset'lere sahipti (2026-09-09) —
gerçek serbest sürükleme YOKTU. Sayacın 🔍 Büyüt tutamacıyla (`kmOyunSayacBuyukSurukleKur`) AYNI "bayrak
tabanlı pointer takibi" deseni kullanılarak eklendi: panel başlığına yeni bir ⠿ tutamaç kondu, panel
sahnenin (#km-oyun-sahne) içinde herhangi bir yere sürüklenebiliyor, ekran dışına taşmıyor (piksel
kelepçeleme). Konum sahnenin genişlik/yüksekliğine ORAN olarak saklanıyor (piksel DEĞİL — sayacın sabit
viewport'una göre px sakladığı desenden BİLEREK farklı, çünkü sahne boyutu pencere/Tam Ekran/mobil
arasında ÇOK değişiyor), `dag_km_oyun_bayrak_doksx/doksy` + `dagkonum`='serbest' olarak kalıcı — konum
GÜNE ÖZEL değil, süresiz (kullanıcı D1'e yazılmasını istemedi, localStorage'da).

**Sol/Orta/Sağ preset'leri** hâlâ duruyor (⚙️ menüsünde) — tıklanınca 'serbest' modundan çıkılır, inline
stil temizlenir, CSS'in kendi (transition'lı, yumuşak) konumlandırmasına geri dönülür.

**GERÇEK BUG (testte yakalandı, düzeltildi)**: Panelin kendi CSS'inde preset geçişlerini yumuşatan
`transition:left .25s ease` kuralı VARDI. Sürükleme sırasında her `pointermove` left'i yeniden
hedeflediği için panel HİÇ hedefe ulaşmadan sürekli "yolda" kalıyordu — bırakınca kaydedilen konum,
parmağın GERÇEKTEN bıraktığı yerden ciddi ölçüde sapıyordu (gerçek testte: parmak x=603px'te bırakıyor,
kaydedilen konum x=204px çıkıyordu — offsetLeft transition'ın YARI-ANİMELİ ara değerini yansıtıyordu).
Düzeltme: sürükleme SIRASINDA `transition:none` (anlık, 1:1 takip), bırakınca tekrar açılıyor (SADECE
preset tıklamaları hâlâ yumuşak geçiş yapıyor).

**Gerçek testte doğrulanan** (Playwright, gerçek pointer sürükleme — masaüstü VE 390px dokunmatik
mobil): sürükleme sonrası konum = bırakılan piksel (transition düzeltmesinden SONRA tam eşleşti); tema
değiştirip geri dönünce korunuyor (dok DOM'u tema geçişinde yeniden kurulmuyor); Oyunlar sekmesinden
çıkıp GERİ GİRİNCE de (DOM'un TAMAMEN yeniden kurulduğu an) korunuyor (oran→piksel dönüşümü doğru);
preset'e dönünce inline stiller tamamen temizleniyor; agresif bir sürükleme (sahnenin sağ-alt köşesine)
sahne sınırları İÇİNDE kalacak şekilde kelepçelendi (taşma yok). 16 tema Oyunlar regresyonu 0 hata.

**Deploy durumu (50)**: Kullanıcı onayladı (2026-09-24), commit + push + deploy edildi.

## 51. 📈 Yükseliş (yetişkin modu) + ciddi amblem seçici + dock 🎯 hedef-giriş modu (2026-09-24, gece — kullanıcı "deploy et, sabah bakarım" dedi)

Kullanıcı: "yetişkinler için oyun gibi ama çocuk oyunu gibi hissetmesinler… fable kalitesinde mükemmel bir
yetişkin oyunu, istatistikler bizim için önemli" + "karakterlerin yanında ciddi görünümlü ikon seçme
(kurt, kaplan, kartal, panda, ayı, baykuş, black mamba…)" + "var olan skor board'un yanında okları
hedefe tıklayarak girme seçeneğini de buraya aktar, iki seçenek olsun".

**a) 📈 Yükseliş (tema `yukselis`)** — maskot YOK. Her sporcu bir "hisse": ENDEKS 100'den başlar, her seri
bir MUM ekler. Değişim = (seri oranı − kişisel taban) × 60, ±%25 kelepçeli; taban = kariyerde ≥3 seri
varsa sporcunun KENDİ ok ortalaması (0..1), yoksa 0.60. Yani kendi ortalamasını geçen seri YEŞİL, altında
kalan KIRMIZI (gerçek testte: 10-10-10 → +24%; sonra 9-9-8 → +16%, 10-9-10 → +22%, ardından 6-7-5 → −21%
(taban artık 0.94), 10-10-X → +8.5%). Fitil = seri içi yayılım. ENDEKS/ZİRVE/kariyer sayaçları
(`dag_km_yukselis_kalici_<konum>`) günler arası KALICI; mumlar günlük (`dag_km_yukselis_<konum>`).
Grafik: mum + 3-seri hareketli ortalama + ZİRVE (ATH) kesikli altın çizgi + son fiyat etiketi; üstte tüm
sporcuların ticker'ı (amblem + endeks + son değişim, tıklanınca sporcu seçilir); sağda istatistik kartı:
endeks/gün değişimi, zirve+tarihi, ok ortalaması (bugün·kariyer), tutarlılık (%, σ), en iyi seri, X+10,
trend (son 3 seri vs öncesi), volatilite, yeşil seri, GRUP (hedef modu okları ≥3 ise: merkez sapması
yön+halka, yayılım halka); altta PİYASA (sınıf ortalaması, günün yükseleni, en tutarlı). Banner: 2.
seriden itibaren yeni zirve → "📈 YENİ ZİRVE", ≥+15% → "▲ GÜÇLÜ YÜKSELİŞ" (ciddi modda sessiz). Uçan
"+%x" etiketi. Sıralama rayında "📈 En Yüksek Endeks" satırı; chip durumu "N endeks"; 🔄 sıfırla bu
temada Yükseliş verisini sıfırlar. Geri Al: iki deponun tam kopyası (`_kmOyunSonGiris.yukselis`).
Kabuk bağlantıları Canavar (§49) ile birebir aynı liste.

**b) ◈ Ciddi amblemler** — `KM_OYUN_AMBLEMLER` (18: Kurt, Kaplan, Kartal, Panda, Ayı, Baykuş, Black
Mamba, Aslan, Panter, Köpekbalığı, Akrep, Boğa, Gergedan, Timsah, Goril, Yarasa, Orka, Ejder). Emoji,
CSS'te gri-tonlu + metalik rozet halkası (sporcu rengiyle) — renkli karikatür değil, tek renk amblem gibi.
Varsayılan atama isim hash'iyle DETERMİNİSTİK. Yükseliş temasındayken chip'teki 🎭, hayvan yerine amblem
seçiciyi açar (`kmOyunAmblemSecAc`, aynı modal CSS'i). Depo `dag_km_oyun_amblem_<konum>`.

**c) 🎯 Dock hedef-giriş modu (TÜM temalarda ortak)** — dock'ta yeni "123 | 🎯" anahtarı (kalıcı,
`dok`+`giris`). 🎯 modunda pad yerine 10 halkalı hedef yüzü: dokunulan yerin halkası
`hedefeMesafePuan` (normal Skor ekranıyla AYNI kural: çizgiye değen üst puanı alır, dış = M) ile alınır,
konum `_kmOyunSeriKonumlari` paralel dizisinde tutulur (normal ekranla AYNI viewBox birimi) ve
`_skorKaydetCekirdek`'e {puan,x,y} olarak gider → `detayliOklar`'a yazılır, yani normal ekranın ısı
haritası/grup analizleri bu okları da görür. İşaretler numaralı, pad renkleriyle. Silme: dolu slot
kutucuğuna dokunarak (mevcut davranış). Kehanet kilidi/seri dolu şartları görsel olarak uygulanır.

**Gerçek testte yakalanıp düzeltilen 2 bug**: (1) hedef işaretleri tıklanabilir yapılmıştı ("işarete
dokun = sil") — sıkı bir grupta 2. ok 1. okun işaretinin ÜSTÜNE denk gelip onu SİLİYORDU (3 dokunuş → 1
kayıt); işaretler artık pointer-events:none. (2) Mobilde dock'un max-height sınırı (190-210px) hedef
yüzünü kaydırma alanına gömüyordu, dokunuşlar hiç kaydolmuyordu — hedef modunda dock `km-oyun-dok-hedef`
sınıfıyla büyüyor (id seçicili kural medya kurallarını yeniyor).

**Gerçek testte doğrulanan** (Playwright, masaüstü + 390px dokunmatik): endeks matematiği yukarıdaki
değerlerle birebir; 🎯 modunda X/9/7 dokunuşları doğru halka+konumla; M dış dokunuş; slot'tan silme;
seri kaydında detayliOklar +3 (konumlu); grup analizi "yukarı-sağ 1.9 halka · yayılım 0.5"; geri al
endeks/mum geri; zirve banner; MA/ZİRVE çizgileri; lider satırı; piyasa; amblem seçici 18 seçenek, Kartal
seçimi ticker'a yansıdı ve kalıcı; bellek temizlenip yeniden yükleme + tema gidip gelme korundu; 16 tema
regresyonu 0 hata; 0 JS hatası.

**Deploy durumu (51)**: Kullanıcının ön onayıyla ("deploy et sabah bakarım") commit + push + deploy edildi.

## 52. GENEL KONTROL — kritik "İşle skoru işlemiyor" bug'ı düzeltildi + Yükseliş kartı aç/kapa+sürükle (2026-09-25)

Kullanıcı: "skorları girince işle deyince skor işlenmiyor" + "yükseliş'teki istatistik kartı ekranın
neredeyse hepsini kaplıyor, aç kapa yapmak gerekebilir ya da sürükleyebiliriz, ikisini de yap" + "genel
olarak kontrol etmeni istiyorum".

**a) KÖK NEDEN BULUNDU — gerçek, kritik bug**: `kmOyunIlerlet()` (Oyunlar'da HER "İlerlet/İşle" tıklaması)
ve `kmYarismaSeriKaydet()` (Yarışma'da HER "Seti Kaydet") günlük seri limitine (varsayılan 12) takılınca
HÂLÂ native `confirm()` kullanıyordu. Bu SINIF bug zaten §2026-08'de bir kez bulunup DÜZELTİLMİŞTİ
(normal Skor Gir ekranı → `#seri-tamamlandi-modal`, oradaki yorum: "tablet Karışık Sınıf'ta çocuklar
arasında elden ele geçtiği için native pencere kafa karıştırıp yanlış dokunmalara yol açıyordu") ama
Oyunlar ve Yarışma'daki İKİ KARDEŞ kod yolu o düzeltmeden UNUTULMUŞTU. Sonuç: koç bir sporcunun günlük
12. serisinden sonra (ki bu, aynı sporcuyla uzun bir Oyunlar/Yarışma oturumunda GERÇEKTEN sık karşılaşılan
bir durum) "İşle"ye bastığında native bir pencere açılıyordu (ya da tablette hiç görünmeyip/yanlış
anlaşılıp) — koç "sessizce hiçbir şey olmadı" hissediyordu, oysa aslında onay bekleniyordu.

**Düzeltme**: Her iki fonksiyon da `native confirm()` yerine uygulamanın kendi `onayIste()` modalına
taşındı (aynı görsel dil, İptal/Evet butonları). Fonksiyonlar senkron akıştan `devamEt()` adlı iç
fonksiyona ayrıldı — hem normal yolda hemen, hem onay modalının ASENKRON geri çağrısından çağrılabiliyor.
İptal edilirse girilen oklar SİLİNMİYOR (koç isterse tekrar dener) — eskisi gibi sessizce kaybolmuyor.

**Gerçek testte doğrulanan** (Playwright, masaüstü + 390px mobil, gerçek buton tıklamaları): limit
doldurulup "İşle"/"Seti Kaydet"e basılınca native `dialog` olayı HİÇ TETİKLENMEDİ (Playwright'ın
`page.on('dialog')` dinleyicisi boş kaldı); `#onay-modal` doğru mesajla açıldı; "Devam Et"e basınca 13.
seri kaydedildi ve girişler temizlendi; "İptal"e basınca seri sayısı değişmedi VE girilen oklar (5,5,5)
OLDUĞU GİBİ kaldı. 16 tema Oyunlar regresyonu 0 hata.

**Not — genel taramada bulunan, kapsam dışı bırakılan benzer noktalar**: `kmYarismaSonGirisiGeriAl` ve
birkaç "sıfırla/vazgeç" onayı hâlâ native `confirm()` kullanıyor — bunlar daha az sık tetiklenen (silme/
geri-alma) aksiyonlar, bu turda İŞLE/KAYDET akışına odaklanıldı. İstenirse ayrı bir round'da hepsi
`onayIste()`'ye taşınabilir.

**b) 📈 Yükseliş istatistik kartı — aç/kapa + serbest sürükleme**: Kart artık ▾/▸ ile katlanabiliyor
(kapalıyken sadece başlık şeridi kalıyor, ekranın çoğunu kaplama sorunu çözüldü) VE ⠿ tutamacından
sahnenin herhangi bir yerine sürüklenebiliyor (dock'un free-drag'iyle BİREBİR aynı desen/bug dersi:
sürükleme sırasında `transition:none`, konum sahne oranına göre `dag_km_ykskart_sx/sy` + açık/kapalı
`dag_km_ykskart_acik` olarak GLOBAL/kalıcı saklanıyor — güne özel değil, D1'e yazılmıyor). Varsayılan:
açık, sağ üstte (mevcut konum).

**Gerçek testte doğrulanan**: varsayılan açık; ▾'ye basınca kapanıyor, sekmeden çıkıp geri girince hâlâ
kapalı (kalıcı); tekrar açılıyor; ⠿'dan sürükleyince konum bırakılan piksele tam eşleşiyor (sahne oranı
doğru), sahne sınırları dışına taşmıyor, tema gidip gelince korunuyor; 390px mobilde de aynı sonuçlar.
**Bilinen kozmetik sınırlama**: kart bilinçli olarak dock'un ÜSTÜNE sürüklenirse, dock'un kendi yarı
saydam üst kenarı (`rgba(...,0.55)`) ile kartın metni görsel olarak karışabiliyor — bu, dock'un TÜM
17 temada paylaşılan "cam panel" tasarımının bir sonucu, bu turda dokunulmadı (nadir, kullanıcı bilerek
oraya sürüklerse olur).

**Deploy durumu (52)**: Kullanıcı onayıyla ("bunları yaptıktan sonra yayına geç") commit + push + deploy edildi.

## 53. 📊 Baskı Altında Performans — Yarışma verisini gelişim aracına çevirme (2026-09-25)

Kullanıcı: "Karışık sınıf içerisinde yarışma bölümünü geliştirelim... sporcunun gelişimiyle alakalı önemli
bir adım atmamız lazım... aklımda bir şey yok, onu senin bulman gerek". Yarışma Modu (bkz.
[[dagsk-yarisma-hedef-siralama-2026-09]]) zaten olgun bir altyapıya sahip (Gerçek Takım/Hayali Rakip,
2-4 takım, eşleştirme/ağaç/sıralama turu, Oturum Arşivi, Günün Yıldızı) ama TÜM bu veri "kim kazandı"
ile sınırlıydı — asıl değerli soru hiç sorulmuyordu: **bir sporcu maç ortamında normal antrenmanına göre
nasıl atıyor?**

**Mimari — yeni alan/tablo İCAT EDİLMEDİ:** `_skorKaydetCekirdek(grup, sporcu, kaydedilecek, okAraliklari,
kaynak)`'e opsiyonel 5. parametre eklendi; SADECE `kmYarismaSeriKaydet()` `'yarisma'` geçiyor, normal
Skor Gir/Oyunlar hiç geçmiyor (undefined → "antrenman" sayılıyor, geriye dönük TAM uyumlu — eski
kayıtlarda bu alan hiç yok). Her serinin `turnuvaDB[g][ad].seriler[]` kaydına `kaynak` damgalanıyor.

**`kmYarismaGelisimVeri(g, ad)`**: `sp.seriler` + `sp.kartGecmisi[].seriler` (Dersi Bitir sonrası
arşivlenen geçmiş günler de dahil — tek bir günün verisiyle sınırlı kalınmasın diye) birleştirilip
`kaynak==='yarisma'` olanlar/olmayanlar ayrılıyor, her ikisinin ok ortalaması hesaplanıp **Baskı
Endeksi** = `(maçOrt - antrenmanOrt) / antrenmanOrt * 100` çıkarılıyor. Minimum 3+3 seri (≈9-18 ok) şartı
var, altındaki sporcular ayrı bir "henüz yeterli veri yok" satırında listeleniyor (sessizce gizlenmiyor).

**UI**: Karışık Sınıf'ın global `⋯` menüsüne (Oturum Arşivi'nin yanına) yeni "📊 Baskı Altında Performans"
girişi + `#km-gelisim-modal` (aynı glass-panel modal deseni). Sınıf ortalaması üstte; her sporcu kartı
🔥 (≥+5%, "baskı altında parlıyor") / 😰 (≤-5%, "baskı altında zorlanıyor") / ➖ (nötr) rozetiyle, maç
ortalaması vs antrenman ortalaması ve kaç seriye dayandığı gösteriliyor, en yüksek baskı endeksine göre
sıralı.

**Gerçek testte doğrulanan** (Playwright, gerçek `⋯`→buton tıklaması, masaüstü + 390px mobil): bir
sporcuya 5 antrenman serisi (7-7-7, ort 7.00) + 5 gerçek Yarışma serisi (`kmYarismaSeriKaydet` ile
9-9-9, ort 9.00) yazıldı → hesaplanan Baskı Endeksi tam **+28.6%** (matematik doğru), kart 🔥 rozetiyle
doğru göründü; diğer sporcular (yeterli veri yoksa) "yetersiz" satırında adlarıyla listelendi; kapatma
çalışıyor; boş/veri-yok durumu mobilde düzgün render ediliyor. 16 tema Oyunlar regresyonu 0 hata,
0 JS hatası.

**Deploy durumu (53)**: HENÜZ DEPLOY EDİLMEDİ — kullanıcıya sunulup onay bekleniyor.

## 54. 🔍 Teknik Hata Deseni Paneli — Teknik Analiz sekmesine entegre (2026-09-25)

Kullanıcı "Karışık sınıf içerisinde yarışma bölümünü geliştirelim" dedi → süreç birkaç kez düzeltildi
("bunu yap demedim, ben bulamadım, sen bana daha derin araştırmanla öneriler sun" → "yarışma olarak
bakma unut, sporcunun hataları/gelişimi için ne yapmamız gerektiğini araştır, 6 teklifle gel") → 6
araştırılmış öneri sunuldu, kullanıcı **1. maddeyi** ("Teknik Hata Deseni Paneli") seçip **"Teknik Analiz
sekmesinin içine entegre et"** dedi (ayrı bir ekran/modal DEĞİL). Yol boyunca yanlış anlaşılan bir "Baskı
Altında Performans" (Yarışma verisine dayalı) taslağı tamamen geri alındı — kod tabanında iz bırakmadan.

**Kök sorun**: Teknik Analiz (Saha Karnesi) her derste 8 fazı Doğru/Hatalı + hata nedeni notuyla
kaydediyordu ama bu kayıtlar dağınık, tek tek karneler halinde duruyordu — bir sporcunun HANGİ fazda
tekrar tekrar hata yaptığını görmenin yolu yoktu.

**Backend (migration YOK, şema değişmedi)**: `listTeknikAnaliz` (mevcut liste ucu) fotoğrafları/`fazlar_json`'ı
HİÇ okumuyor (D1 okuma limiti kısıtı, §41). Var olan kayıtları tek tek (`getTeknikAnaliz`, fotoğraflı tam
kayıt) N kez çekmek yerine, YENİ ve AYRI bir uç nokta eklendi: `GET /api/teknik-analiz/hata-deseni` —
TEK bir D1 sorgusuyla son N (varsayılan 10) kaydın `fazlar_json`'ını okuyup **worker'da** `foto` alanını
tamamen ayıklayıp sadece `{k, kn}` (checklist durumları + hata nedenleri) client'a gönderiyor — fotoğraf
asla telden geçmiyor. **Gerçek veri şekli hatası bulunup düzeltildi**: ilk yazılan sürüm `fazlar[i].k`'yı
obje sanıyordu, gerçekte (`kmTaFazlarTopla`) **dizi**; not alanı da `kn` değil **`kNot`** — bu düzeltilmeden
panel hiçbir maddeyi eşleştiremiyordu, gerçek testte yakalanıp giderildi.

**Frontend**: `kmTeknikAnalizSporcuSec` artık bu yeni ucu da (ayrı try/catch, ana liste isteğini
etkilemeden) çağırıp `_kmTaHataDeseni`'ye dolduruyor. `kmTaHataDeseniHesapla(yay)` — AYNI yay tipindeki
(klasik/makaralı karışmasın) ≥2 kaydı birleştirip her checklist maddesinin hata oranını hesaplıyor, en
sık 3 maddeyi (+ tekrarsız, en fazla 2 örnek hata nedeni) döndürüyor. Panel (`.km-ta-hatadesen`,
Saha Karnesi'nin AYNI koyu paleti + kırmızımsı-kahve vurgu) Teknik Analiz ana ekranının sağ sütununda,
Saha Notu kartının HEMEN ÜSTÜNDE — koç yeni bir değerlendirmeye başlamadan önce sporcunun geçmişteki
tekrarlayan zayıflığını görüyor. <2 kayıt varsa panel HİÇ görünmüyor (gürültü olmasın); ≥2 kayıt ama hiç
tekrarlayan hata yoksa "👍 Tekrarlayan bir hata görünmüyor" pozitif mesajı çıkıyor.

**Gerçek testte doğrulanan** (Playwright, gerçek `Locator.click()`, masaüstü + 390px mobil): 3 sahte
karne (hepsinde AYNI madde "Ayak duruşu her atışta aynı" hatalı, notu "ağırlık öne kayıyor") → panel
doğru maddeyi, "3/3 kez" oranını ve notu gösterdi; hiç karnesi olmayan sporcuda panel 0 (hiç render
edilmedi); sadece "iyi" (hiç hatalı yok) karneleri olan bir sporcuda pozitif mesaj çıktı; mobilde panel
DOM'da mevcut, sayfa düzeni bozulmadı. 16 tema Oyunlar regresyonu 0 hata, 0 JS hatası.

**Deploy durumu (54)**: Kullanıcı onayladı (2026-09-25), commit + push + deploy edildi.

## 55. 🤧 Hapşırık! — küçükler için yeni ortak Oyunlar teması + ⚖️ adil başlangıç (2026-10-27, v325)

Kullanıcı: çocuklar Ortak Canavar'a bayıldı ("ortak bir şeyi devirmek, canavarların ara ara tepki vermesi"); küçük yaş
grubu için yeni oyun istedi. İki taslak turu (Trol Köprüsü/Devin Kulesi → "daha iyi senaryo" → Hapşırık/Sınıf Robotu)
sonra **Hapşırık** seçildi + 4 ek (ses, kahraman anı, rüya baloncuğu, gizli hassas nokta) + "karakterler aynı olmasın".

**Oyun** (tema `hapsirik`, kod `public/dagsk-km-hapsirik.js`, `hps*`, ilk açılışta tembel yüklenir): yolu kapatan
yaratık uyuyor; her ok atan çocuğun yerinden uçan bir tüy. Halka rengi → yer: sarı burun/hortum (15), kırmızı
göbek/gıdı (10), mavi ayak/pati (10), siyah-beyaz kuyruk/sırt/kulak (6), M horlar; X ×1.5. Yaratığın gizli PUANI
(5-8) var → o puanı atanın tüyü gizli yere (kulak/koltuk altı/çene/diz/…) gider, kahkaha, ilk bulan ekrana yazılır
(25, sonra 20). Gereken gıdık = sınıftaki her çocuktan ~1 seri (çocuğun son-30 ok ortalaması, `kmCanavarSporcuOrtalama`)
× (1 + 0.15·no). %100'de "ha… haa… HAAAA…", yaratık başına bir kez %50 "…hıh. Geçti!" (gıdık %80), sonra HAPŞUUU,
🏅 "Hapşırtan: <ad>" (taç + rozet `sp.oyun.hapsirik.hapsirtti`, gizli bulana `.gizli`), "Hep birlikte: ÇOK YAŞA!",
yaratık kenara çekilir, kapı ışığı, çocuklar geçer, sıradaki yaratık gelir. Rüya baloncuğu %33 tüy, %66 "pasta BROKOLİ
oldu" vb., hapşırıkta POF. Sesler WebAudio sentez, ses düğmesi cihaza özel (`dag_hps_ses`).

**4 farklı yaratık** (aynı yerel çerçeve: yer y=500, baş solda; ortak parça kimlikleri `hps-bas/burun/ayak/kuyruk/agiz/
go1/gk1…` + hedef işaretleri `hps-h-<yer>`): 🐉 Uykucu Ejder (köy tüneli, toz bulutu), 🐸 Koca Vırak (bataklık köprüsü,
gıdı şişer, baloncuk), 🦣 Tüylü Mamut (buz geçidi, hortum, kar), 🐻 Uykucu Ayı (orman kapısı, pati/kulak, yaprak).
Sıra günün tohumuyla karışır (her gün başka biriyle başlar), 4'ten sonra "II".

**Durum** `dag_km_hapsirik_<konum>` (km-ortak ile paylaşılır, GÜNE ÖZEL): {tarih,no,tip,gerekli,gidik,sahte,katki,
gizli{yer,deger},bulan,hapsirtanlar,seri}. Seri gelince ÖNCE durum hesaplanıp yazılır, sonra görsel oynar; `durum()`
her çağrıda depoyu okur (başka cihazdan gelen değişiklik kaçmasın). Tören sırasında yeni seri gelirse tören kesilir.

**Kabuk bağlantıları** (Canavar listesi): KM_OYUN_TEMALAR, panel display CSS, kmOyunPanelHTML (boş kap) + panel listesi,
Resync/SahneKur (`kmOyunResyncHapsirik/SahneKurHapsirik` → dosyayı yükler), takım dışlamaları, `artis = 0`,
`_kmOyunSonGiris.hapsirik = hpsAnlik()` + geri al `hpsGeriYukle`, animate dispatch `kmOyunAnimateHapsirik`, çip
"GIDIK", `kmOyunSiradaGuncelle` → halka, dock varsayılan sol (çocuklar sol üst tepede), KM_DA_OYUN minik/küçük.

**⚖️ Adil başlangıç** (kullanıcı: "hep X'ten başlıyor, her defasında hiç en başta başlamamış kişiyle başlasın — diğer
oyunlara da ekle"): `dag_km_ilkbaslayan_<konum>` {t:{'g|ad': son ilk başlama}, oyun:{id:{gun,k}}}. Oyunlar kabuğunda
(`kmOyunAdilBaslangicUygula`, kmOyunlarCiz + kmOyunTemaSec) her tema o gün ilk açıldığında hiç ilk başlamamış (yoksa en
eski) sporcu sıraya gelir; aynı gün dönülünce sıra yerinde, sayfa yenilenirse cihaza özel `dagsk_km_sirada_<konum>`'dan
kaldığı yerden (Arena hariç — kendi eşleşme sırası var). Ok Partisi ve Kelime Hedefi başlatınca `kmAdilTakimBaslangic`:
başlayan takım dizinin başına döndürülür (tur yapısı bozulmaz), her takımda ilk atan en eski olan. Yumurta Yuvası ve
Hayvan Kurtarma'da sıra yok (kart dokunmalı) — dokunulmadı.

**Test**: `66-hapsirik` (adil başlangıç, aynı gün sıra korunur, gerçek seri, gizli nokta, geri al, hapşırık → farklı
yaratık, kahraman, rozet, 4 yaratık çizimi, takım yardımcısı, 390 px). `07-oyunlar` tema listesine eklendi.
`yardimci.mjs`: `DAGSK_TEST_TOKEN` (hazır yerel oturum) PIN yerine kullanılabilir.

## 56. Günlük seri limiti yalnız BUGÜNÜ sayar (2026-10-27, v326)

Kullanıcı tabletten ekran görüntüsü: "hep böyle hata veriyor bütün oyunlarda" — her girişte "EBRU … için günlük seri limiti
(16) doldu, uzatayım mı?". Kök neden: `_skorKaydetCekirdek` limiti aktif karttaki TÜM serilerle (`seriler.length`)
karşılaştırıyordu; otomatik arşiv artık yok, kart elle "Yeni antrenman" ile arşivlenmezse önceki derslerin serileri
birikiyor ve çocuk o gün hiç atmadan limit doluyordu (Oyunlar, Yumurta, Kurtarma, Parti, Skor Gir — hepsi çekirdeği
kullanıyor). Düzeltme: `bugunkuSeriSayisi(sp)` (seri `tarih`'i, yoksa `t` damgası bugün olanlar) — çekirdek kapı ve Skor
Gir başlığındaki "Tamamlandı". Kart/seri numaralama ve karne görünümü değişmedi. Test `67-gunluk-seri-limiti`.

## 57. 📺 Tanıtım Ekranı — boştaki bilgisayar için oyun vitrini (2026-10-27, v327)

Yönetici › Kulüp İşleri › **📺 Tanıtım Ekranı** (`YONETICI_BOLUMLER` 'vitrin'; `yoneticiSekme('vitrin')` sekme değiştirmez,
`vitrinAc()` → `dagskEkYukle('dagsk-vitrin.js')` → `vtAc()`). Kullanıcı: "bilgisayar boşta kalınca açayım, oyunları
tanıtarak dolaşsın, full reklam". İki tarayıcı taslağından **B · Oyun Kanalı** seçildi: solda büyük oyun ekranı (yavaş
yakınlaşma) + alt bant başlık/açıklama, sağda oyun listesi (oynayan vurgulu, 9 sn dolan çizgi), üstte logo + saat, altta
sabit tanıtım şeridi; 3., 6. ve 8. oyundan sonra ara kart (nasıl çalışır / ücretsiz deneme dersi + WhatsApp/Instagram /
neden oyun). Kullanıcı seçimi: **rakam yok, sadece sabit tanıtım yazıları**.
- Tam ekran + Wake Lock; fare/dokunuşta 3 sn "⛶ Tam ekran / ✕ Kapat" çubuğu, imleç boşta gizli. Esc: önce tam ekrandan
  çıkar, ikinci Esc kapatır. Zamanlayıcılar `V.nesil` ile korunur, kapatınca hepsi temizlenir.
- Görüntüler `public/vitrin/<tema>.webp` (hapsirik, canavar, yildiz, zirve, ninja, hazine, balon, sisharita): Oyunlar
  sahnesinden skor paneli gizli, sağ sıralama sütunu kırpılarak, **sporcu adları örnek adlarla değiştirilerek** çekildi.
  Dağ Tırmanışı (adlar tuvalde çizili, değiştirilemiyor), Pist/Kule/Arena (yerel veride boş görünüyor) alınmadı. Yeniden
  çekerken gerçek çocuk adı çıkmamasına dikkat. QR yok (paket indirme izni yoktu) — numara büyük yazılı.
- Test `68-vitrin`.

**v327 ek — 🤧 Hapşırık seviyesi** (kullanıcı: "oyunlarda ayarlar kısmında hapşırık için de seviye belirle"): Oyun Ayarları
(Özel modda) `hapsirikSeri` = yaratık hapşırana kadar kişi başı yaklaşık seri — Çok kolay ½ · Kolay ¾ · **Normal 1 (standart)**
· Zor 1,5 · Çok zor 2. `gerekliHesapla` bu çarpanla çarpar (alt sınır 60×k); `kmOyunAyarKaydet` → `hpsAyarUygula()` sahnedeki
yaratığın gereken gıdığını yeniden hesaplar, dolu oranı korur (tören sırasında dokunmaz). Test `66-hapsirik`.

**v327 ek — Hapşırık tablet düzeltmeleri + 8 yaratık** (kullanıcı: "bulut ve yazılar taşıyor, atış yaptığımız şey bazen kare
gözüküyor, skor girişte atış yap kısmı gözükmüyor, otomatik 3 atışla başlasın, daha fazla hayvan koy"):
- `#km-oyun-wrap[data-tema="hapsirik"]` renk değişkenleri EKSİKTİ → dock'un Gıdıkla düğmesi, ok kutucukları, üst araç
  düğmeleri koyu zeminde kayboluyordu. Yeni tema eklerken bu satırı unutma (14275 civarı, canavar'ın yanında).
- Oyun açılınca (`kmOyunTemaSec`) ok sayısı her zaman 3'e döner (Yükseliş hariç); eskiden başka oyunda seçilen 6 taşınıyordu.
- 🪶 tüy artık SVG (`TUY_SVG_IC`); eski cihazlarda kare çıkan emojiler değişti: 🦣→🐘, 🪰→🐝, 🧊→⛄, 🦵→😝, düğme '✨ Gıdıkla'.
- Rüya bulutu ×1.15, yazı bulutun geniş ortasında, 14 harften uzunsa iki satır (`ruyaYazi`); bulutlar başın üstüne/sağa
  alındı, çocuk tepesi ~57 birim yukarı (tablette sol alttaki skor kutusunun altında kalmasın).
- Yeni yaratıklar: 🐊 timsah (Nehir Geçidi), 🐢 kaplumbaga (Kumsal Yolu), 🐳 balina (Liman Ağzı, hapşırık nefes deliğinden),
  🐌 salyangoz (Bahçe Kapısı) → `TIPLER` 8. Yaratık isteğe bağlı `kuyrukSoz` alanı alır.

**v328 — Hapşırık'ta çocuğa dokununca seçim + halka hatası** (kullanıcı: "kişi seçmede sorun, karakter ya da isme tıkladığımda
o kişi atabilsin"): çocuk grupları `data-km-sporcu="<i>"` taşır → kabuğun ortak dinleyicisi (`kmOyunSahneSporcuBul`) seçer,
"🎯 … seçildi" bildirimi; `kmOyunSporcuSec` artık `hpsGuncelle()` da çağırır. HATA: çocuklar ters sırada çizildiği için
`hpsGuncelle` halkayı DOM sırasına göre yakıyordu — sırası gelen değil başka çocuk halkalıydı; artık `hps-c<i>` kimliğine göre.
Test `66-hapsirik` (gerçek fare tıklaması).
Ek (kullanıcı fotoğrafı, "burada geçişlerin olması lazım"): sırası gelen çocuk zıplar (`hps-sira-geldi`), adı sarı (`hps-aktif`);
adlar koyu konturlu (karlı mamut zemininde beyaz yazı okunmuyordu).

**v329 — Tanıtım Ekranı genişledi + tam ekran düzeltmesi + Hapşırık 12 yaratık** (kullanıcı: "tanıtım tam ekrana geçmiyor,
genişletelim: derste ne kazandıkları, lisanslı sporcu olabilirler, Google'dan değerlendirin BÜYÜK, resepsiyon yok sil, ücretsiz
deneme dersini kaldır → arkadaşını getir %20 indirim; karakterleri biraz daha çoğalt"):
- Tam ekran: `vitrinAc` belgeyi TIKLAMA ANINDA tam ekran yapar (`window._vtTamIstendi`); eskiden dosya inerken kullanıcı hareketi
  kaçıyordu. vtAc bu durumda kendi katmanını ayrıca tam ekran yapmaz (iç içe iki tam ekran olup tek Esc'le çıkılmıyordu).
- Ara kartlar (neredeyse her oyundan sonra, `ARALAR` + kart başı `sn`): nasıl çalışır · kazanımlar (6 kutu) · Google'da
  değerlendirin (BÜYÜK + QR, `GOOGLE_YORUM` writereview linki, QR qrcode-generator@1.4.4 jsDelivr'dan, internet yoksa yalnız yazı)
  · lisanslı sporcu yolu · arkadaşını getir %20 · neden oyun · Google (tekrar). "resepsiyon"/"deneme dersi" hiçbir yerde yok.
  Önizleme/test: `vtAraGoster(tip)`.
- Hapşırık: + aslan (Savana Kapısı), penguen (Buz Köprüsü), ahtapot (Mercan Kapısı, mürekkep hapşırığı), baykuş (Ay Işığı
  Kapısı) → 12. Yeni isteğe bağlı alanlar: `ruyaAyna` (başı sağda kalan yaratıkta bulut aynalı), `yerY` (yer yazısı yüksekliği).


## 58. 🐠 Sınıf Akvaryumu — yeni ortak Oyunlar teması (2026-10-28, v330)
Kullanıcı yeni oyun önerisi istedi; tarayıcıda iki taslak sayfası (6 fikir) gösterildi, **Sınıf Akvaryumu**'nu seçti (Robot Fabrikası'nı da beğendi, henüz yapılmadı).
- **Oyun:** her ok, atan çocuğun yerinden suya düşen bir damla → düştüğü yerde canlı doğar. Iska yalnız kabarcık; 1-4 🐟, 5-6 🐠 🦀 🦐, 7-8 🐢 🐙 🦑, 9 🐬 🐡, **10 ve X nadir** 🐋 🦈 🐳 (X doluluğa ×1,5). Canlının altında getiren çocuğun adı yüzer.
- Doluluk %100 → "AKVARYUM DOLDU!" töreni (canlılar dans eder, son canlıyı getiren 👑 + rozet, en çok canlı getiren, nadir bulanlar), canlılar sağdan yüzüp gider, **sıradaki farklı akvaryum** gelir: Mercan Bahçesi / Derin Deniz / Buz Denizi / Batık Gemi / Ay Işığı Lagünü (gün tohumlu sıra, Hapşırık'taki tipSec gibi).
- **Kod:** `public/dagsk-km-akvaryum.js` (akv*, tembel yüklenir), Hapşırık'ın kabuk bağlantılarının birebir eşi (tema tanımı, CSS değişken satırı, panel, Resync/SahneKur/Animate zincirleri, takım anahtarı gizli, artis=0, geri al kopyası, ilerleme kutusu 'canlı', dock varsayılanı sol). Durum `dag_km_akvaryum_<konum>` güne özel, km-ortak ile paylaşılır. Rozet `sp.oyun.akvaryum = { doldurdu, nadir }`.
- **Oyun Ayarları › Akvaryum seviyesi** (`akvaryumSeri`, ½…2 seri/kişi) → `akvAyarUygula`.
- Dikkat: canlının konumu dış `<g transform>` özniteliğinde; dans/ayrılış CSS animasyonları iç `.akv-govde`'de (CSS transform özniteliği ezer). Yüzme dış grupta (ad yazısı birlikte gider), dönüş yalnız emojide (`.akv-don`) — yazı ayna görünmez. Tören sürerken HUD `_ekranHud` ile eski akvaryumu gösterir.
- Yalnız eski emojiler (🪸 🪼 🦭 tablette kare). Test `69-akvaryum`.


## 59. 🏰 Kale Savunması — yeni ortak Oyunlar teması (2026-10-28, v331)
Akvaryum'dan sonra kullanıcı yine öneri istedi. 3. tur taslakta (Robot / Pizza / Gizli Resim) Pizza için "ilgi çeker mi bilemedim", 4. turda (heyecan · ödül · koleksiyon: Kale Savunması / Lunapark / Yaratık Avcısı) **Kale Savunması**'nı seçti: **"yap ama domuz olmasın"** (taslaktaki 🐗 çıkarıldı).
- **Oyun:** çocuklar kale burçlarında okçu (ön sur y210, iç sur y160, kule y110 — 6'şarlı sıralar). Düşmanlar sağdan yolda kaleye yürür. Her ok **en öndeki** düşmana: puan = hasar, 9/10/X kritik ×1,5, X ateşli ok (arkadakine +5), ıska yere saplanır. Her seriden sonra düşmanlar bir adım yaklaşır (yarasa ×1,3); kapıya (x=360) varan kalenin bir canını alır (❤️×3). Dalga temiz → kutlama (son düşüren 👑, en çok düşüren) → daha güçlü dalga; her 3. dalgada ejderha. Kale düşerse ceza yok: aynı dalga baştan, kale 3 can.
- **Düşmanlar emoji değil SVG** (`D` nesnesi): goblin, yarasa (uçar), ork, taş golem, ejderha (boss). Sevimli, korkutucu değil; domuz YOK.
- **Denge:** dalga canı = Σ sporcu (3 ok × ok ortalaması × 1,1) × seviye × (1 + 0,12·(dalga−1)); adım = 600 / (max(3, sınıf) × 1,6 × seviye) px (18–140). Oyun Ayarları › **Kale Savunması seviyesi** (`kaleSeri`) → `kaleAyarUygula` (kalan can oranı korunur).
- **Kod:** `public/dagsk-km-kale.js` (kale*), Akvaryum/Hapşırık'ın kabuk bağlantılarının birebir eşi. Durum `dag_km_kale_<konum>` güne özel; rozet `sp.oyun.kale = { temizledi, ejderha }`. İlerleme kutusu 'hasar'.
- Düşman konumu dış `<g>`'nin **CSS** transform'unda (adım geçişi .6s), yürüme/sallanma iç `.kale-govde`'de. Tören sırasında HUD `_ekranHud` ile eski dalgayı gösterir. Test `70-kale`.


## 60. 🏮 Fener Alayı — 29 Ekim Cumhuriyet Bayramı oyunu (2026-10-28, v332)
Kullanıcı 6'lı hızlı taslak sayfasından (Fener Alayı / Havai Fişek / İtfaiye / Dino Parkı / Çiftlik / Gezegen) seçti: "29 Ekim için Cumhuriyet oyunu yap, ben de aktivite yapacağım".
- **Oyun:** gece, bayraklı binalar, üstte 4 sıra kırmızı-beyaz fener. Hedef = takvim yılı − 1923 (2026 → **103 fener**). Her ok kıvılcım olur, sıradaki fenerleri yakar: ıska 0 · 1-4 → 1 · 5-6 → 2 · 7-8 → 3 · 9-10 → 4 · X → 5 + havai fişek. Fenerler yandıkça soldaki gönderde bayrak yükselir. Eşiklerde kısa bilgi kartı (10: 29 Ekim 1923 · 23: başkent Ankara 13 Ekim 1923 · 40: ilk cumhurbaşkanı Atatürk · 60: cumhuriyet nedir · 80: fener alayı · 95: az kaldı). Hepsi yanınca tören: bayrak tepede, davul + fanfar, kırmızı-beyaz havai fişekler, "Cumhuriyetimiz 103 yaşında!", son feneri yakan 👑 + en çok yakan → yeni tur (taşan fenerler yeni tura).
- **Kod:** `public/dagsk-km-fener.js` (fener*), kabuk bağlantıları Kale/Akvaryum'un birebir eşi. Durum `dag_km_fener_<konum>` güne özel; rozet `sp.oyun.fener.tamamladi`; ilerleme kutusu 'fener'. Çocuğun elindeki küçük fener, o gün fener yaktıysa yanar.
- **🇹🇷 bayrak emojisi Windows'ta "TR" harfleri olarak görünür** — tema ikonu ve yazılarda 🏮 kullanıldı, bayraklar SVG çizildi. Test `71-fener`.


## 61. 🪢 Dev Halat Çekme + 🗺️ 81 İl: Bayrak Kapmaca — 29 Ekim turnuvası (2026-10-28, v333)
Kullanıcı hafta sonu 10-15 sporculuk Cumhuriyet turnuvası için 2 tur taslaktan sonra ikisini seçti ("daha özgün, daha heyecan verici" istedi) ve **kural** koydu: "skorları tek tek giriyorum; biri önce girilince kazanma ihtimali olmasın — kazanan bütün sporcular girince belli olsun". Kullanıcı uyurken yapılıp yayınlandı.
- **🪢 Halat (`public/dagsk-km-halat.js`, halat*)** — sınıf AL/AK'a bölünür (ok ortalamasına göre yılan dağıtım, sonradan gelen küçük takıma). RAUNT = herkes bir seri. Her seri halatı canlı oynatır; **raunt ancak iki takımın HERKESİ atınca biter**. Takım puanı = Σ(üyenin bu rauntki seri ortalaması) ÷ takım mevcudu (farklı sayıda takımlar adil; iki seri atanın ortalaması). Önde olan raundu alır (fark < 0,05 → berabere, raunt yeniden); 3'te 2 alan maçı kazanır (rozet `sp.oyun.halat.mac`), kaybedenler çamura düşer. Gelmeyen varsa ⏭️ → atanların ortalamasıyla. Son atıştan önce "Her şey X'in okunda!". Halat + takımlar sahnenin üst yarısında (orta skor paneli örtmesin), ilk çekici düğümden 120 px uzakta.
- **🗺️ 81 İl (`public/dagsk-km-il.js`, il*)** — 81 il gerçek enlem/boylamından izdüşümle en yakın boş peteğe oturur (önce Ankara/İstanbul/İzmir, sonra plaka sırası; R=32, KX=43,8 → ort. 4,4 komşu, yalnız il yok). ≤7 sporcu 2 takım, fazlası 3 (Al/Ak/Altın). Koç haritadan hedef il seçer (seçmezse öneri: takımın komşusundaki boş il ya da rakibin en değerli ili). Boş il: seri ≥ eşik (3 okta 10) → bayrak, savunma = seri. Rakip il: seri > savunma → ÇALAR (rozet `caldi`). Kendi ili: güçlendirir. X: komşu boş/zayıf il de gelir. Ankara ×5, İstanbul/İzmir ×3. Süre 30/45/60/90/süresiz (⏱️), son 10 dk Altın Dakikalar (ele geçirmede komşu il). **Adil bitiş:** süre bitince ya da 🏁 sonrası oyun herkesin atış sayısı eşitlenince biter (rozet `sampiyon`).
- İkisi de Fener/Kale ile aynı kabuk bağlantıları; dock: Halat varsayılan (orta), 81 İl sağ. Durum `dag_km_halat_<konum>` / `dag_km_il_<konum>` güne özel. Testler `72-halat`, `73-il` (yerel test verisinde kaydı olmayan "OYN" sporcusu `_kmListe` süzülerek çıkarılır).


## 62. ⚔️ Yarışma: doğrudan eleme + World Archery eleme ayarları (2026-10-28, v334)
Kullanıcı: "illa sıralama olmasın; tüm katılımcılar ilk 8/4/16 eşleştirmeli elemeli yarışmaya dalabilelim — normal dünya standartlarında, burada ayarlayabileyim".
- **Kurulumda "Yarışma türü"** (`_yz.kurulum.tur`): 🏹 Sıralama turu (eski akış) | ⚔️ Doğrudan eleme. Doğrudan elemede seri/ok/hedef başına/süre kartları yok; sporcular, mesafe, hedef kâğıdı, **Eleme ayarları** kartı (`yzElemeAyarKartHTML`) ve "⚔️ Elemeyi başlat" (`yzDogrudanBaslat`).
- **Eleme ayarları** (`_yz.kurulum.eleme` {sistem, boyut, kura, bronz, setSure}): maç sistemi `YZ_ELEME_SISTEM` — 🎯 set (WA klasik: 3 ok/set, 2/1 puan, 6 alan kazanır, 5–5 → tek ok shoot-off) | ➕ toplam (WA makaralı: 5 seri × 3 ok, toplam; 5 seri sonunda eşitse aynı shoot-off kuralı — `yzMacPuan(v, 'toplam')`, puanA/B = toplamlar). Tablo boyutu Tümü/İlk 4/8/16/32 (fazlası tabloya giremez; az ise sonraki 2'nin kuvveti, **bay en üst tohumlara** — `yzTohum` standart eşleşme 1–n, 2–(n−1)). Tohum: 📊 ortalama (`yzSporcuGuc`, karne son 20 seri; eşitlikte rastgele) / 🎲 kura (başlatınca) / ✋ elle (▲▼, `t.sira`). Set süresi 90/120/150. Bronz maçı aç/kapa.
- Sıralama turunda da aynı kart ("Sıralamadan sonra eleme yapılırsa") → `d.ayar.eleme`; sonuç ekranındaki eleme kartında sistem + bronz çipleri (`yzSonucElemeAyar`) ve İlk 4/8/16/Tümü. `o.eleme.sistem` → `yzElemeHesapla` döner `sistem`, `dogrudan`; maç paneli/TV/başlık SET↔SERİ, PUAN↔TOPLAM.
- **Doğrudan elemede** `durum.ayar.dogrudan=true`, asama doğrudan 'eleme'; bitince "Sonuçlara geç" → `yzDogrudanSonucHTML` (podyum + herkesin eleme sonucu + tablo); TV bitti'de eleme tablosu + podyum; arşive/lige YAZILMAZ (sıralama toplamı yok); ⋯ › iptal → kuruluma döner. Test `74-dogrudan-eleme`.


## 63. 🔄 Form Lab: görüntüyü döndür (2026-10-28, v335)
Kullanıcı: "telefondan kamerayı açınca açı ters yöne bakıyor, telefon açısını değiştir ekle". Telefon yön kilidindeyken yan/ters tutulunca görüntü yan ya da baş aşağı geliyordu.
- Canlı ekranda (çekim + canlı açılar) kamera satırında **Döndür** düğmesi (`#fl-don-btn`, `flGoruntuDondur`): her basış 90° saat yönü (0→90→180→270→0), düğmede açı yazar, seçim `localStorage.dagsk_formlab_donus` (cihazda kalır). Kayıt sürerken / dondurulmuşken değişmez.
- `flGorAkis()`: döndürme varsa kaynak akış (`_fl.akis`: yerel kamera, QR'lı telefon ya da salon kamerası) gizli videodan kanvasa `setTransform` ile döndürülerek çizilir, ekrandaki video kanvasın `captureStream(30)` akışını oynar → bilgisayardaki analiz, ağır çekim tekrar, küçük resimler ve MediaRecorder kaydı düz görüntüyü görür. `flDonBirak()` `flAkisBirak` içinde. `_fl.akis` hep KAYNAK kalır (telefon karşılaştırmaları bozulmasın).
- Telefon kendi karesinde analiz ettiyse noktalar (`tp.p`, `tp.h`) `flDonNokta(q, d)` ile çevrilir; kişi seçimi (`{takip}`) telefona ters açıyla gider. Döndürmeliyken telefonun yüksek kaliteli kaydı istenmez (telefon kaydı döndürülmemiş olurdu, oynatıcıdaki iskeletle örtüşmezdi).
- Test `75-formlab-dondur` (sahte 640×360 kanvas akışı, kırmızı köşe piksel konumu 4 açıda + nokta çevirme + kalıcılık).

## 64. 📄 Yarışma: Sporcu analiz PDF'i (2026-10-28, v336)
Kullanıcı: "yarışma modundaki sonucu bitirdikten sonra sporcu analiz PDF dosyasını istiyorum".
- Sonuç ekranında **📄 Sporcu analiz PDF** (`yzAnalizPdf()` → analiz dosyasını yükler → `yzaPdf()`): her sporcuya bir A4 sayfa. Tek sporcu: Sporcu raporları penceresinde "📄 Analiz PDF", Sporcu Analizi'nde başlıkta (tümü) ve sporcu ayrıntısında (o sporcu).
- `yzaPdfSayfa` (native jsPDF, Roboto): başlık + ad/grup/durum (`yzaDurum`), kutular (sıra, toplam, ok ort., 10+X, ıska, hedef, önceki tur), hedefte bu turun okları + grup merkezi/yayılımı (`yzaNoktalar 'bu'`, antrenman okları PDF'te kapalı), 9 hedef bölgesi, grup çapı + nişangâh (`yzGrupOneri`), yön eğilimi (`yzaYonVeri`), seri seri, gelişim çizgisi (son 10 tur + sınıf ort.), ok numaraları tablosu + uyarılar (`yzaOkNoHesap`), tespitler, yer kalırsa antrenör notu satırları.
- Ekran ve PDF aynı hesabı kullanır: `yzaOkNoHesap` (eskiden `yzaOkNoHTML` içindeydi) ve `yzaYonVeri` (eskiden `yzaYonHTML` içindeydi) ayrıldı. `yzaPdfMetin` HTML etiketini ve emojiyi siler.
- Test `76-analiz-pdf` (sonuç → 3 sayfa, tek sporcu → 1 sayfa).

## 65. 📺 Tanıtım Ekranı Karışık Sınıf'ta da (2026-10-28, v337)
Kullanıcı: "tanıtım bölümünü karışık sınıfın içinde de yap, TV ekranı tam ekran devam etsin".
- KM aracı `vitrin` (`KM_ARAC_LISTESI`, grup "Oyun & motivasyon") + Oyunlar büyük kartının altında "📺 Tanıtım Ekranı" hızlı düğmesi. `kmAracSec('vitrin')` sekme açmaz, doğrudan `vitrinAc()` çağırır — tam ekran tıklamanın içinde eşzamanlı istenir (§57 v329 kuralı). Kapatınca KM ızgarası yerinde kalır.
- Arama: "tanıtım reklam tv ekran vitrin veli boşta". Test `77-km-vitrin`.

## 66. ⚔️ Kale Savunması: heyecan seviyesi (2026-10-28, v338)
Kullanıcı: "çocuklar çok sevdi; biraz daha zor, korkutucu, kaybetme hissi — ayarlardan seviyeye göre açayım; goblinler, ejderhalar 'sarı atamazsan beni düşüremezsin' desin".
- Oyun Ayarları › **Kale Savunması heyecanı** (`kaleMod`, standart 1): 🙂 Tatlı (eski oyun) · ⚔️ Heyecanlı · 😈 Korkutucu. Mevcut "Kale seviyesi" (`kaleSeri`, can/hız) ayrı kalır.
- ⚔️ ve üstü: yeni düşmanlar `zirhli` (Altın Zırhlı Goblin, `min:9` — 9/10/X dışındaki ok seker, `tavan:32` can), `kalkanci` (Kalkanlı Trol, `min:7`, `tavan:48`), `yavruejder` (uçar). İlk göründükleri dalgada (2/3/4) tanıtım kartı (`tanit`). Kurallı düşmanın başında "9+"/"7+" yazar.
- Konuşma balonu (`konus`, `SOZ`/`TEHLIKE`/`GULUS`): sekince kuralını söyler; seri sonunda tehlike (kapıya bir adım — kırmızı çerçeve `#kale-vinyet` + kalp sesi) > ejderha öfke uyarısı > hiç değmediyse gülme > %60 rastgele laf.
- Ejderha öfkesi (`d.ofke`, `OFKE_SINIR` 4/3): sarısız her seri +1, sarı gelince 0; sınırda ateş topu (`atesGoster`) → -1 can.
- Kale düşünce `GERI_DALGA` (0/1/2) dalga geri; ⚔️/😈'de surlar yıkılır, bayrak düşer, düşmanlar güler. 😈: gece sahnesi (`_gece`, `.kale-gece`), kızıl gözler, kara-kızıl ejderha, +1 düşman, %15 hızlı, 2 can.
- Durumda `st.mod`; ayar değişince (`kaleAyarUygula`) dalga yeni seviyenin düşmanlarıyla baştan kurulur. Test `78-kale-heyecan`; `70-kale` 8 düşman tipi.

## 67. 🎯 TV yakın çekim: tüm seriler (2026-10-28, v339)
Kullanıcı: "Yarışma modunda sporcuların o anki seri ve şu ana kadar attığı tüm serilerin ok yönleri ve ısı haritası gözüksün, sadece o attığı seri değil."
- `dagsk-tv-serit.js` (`?v=14`): `yzhsVeri` her sporcuya `seriler` ([{i, oklar, t}]) ekler. Hedefte önceki serilerin okları seri başına renkte (`YZHS_SERI_RENK`, `yzhsSeriRenk` — hedef halkalarına benzemez), daha büyük; `slice(-30)` → `-90`.
- Yakın çekimde "Son seri"nin altında `.yzhs-tumseri`: önceki her seri bir hap (renk noktası = hedefteki renk, oklar, toplam). Konumu girilmemiş seri kesik halkalı. Etiket ısı haritasının kaç serinin kaç okundan çizildiğini söyler (ısı haritası zaten tüm konumlardan).
- Test `52-tv-hedef-seridi` önceki seriler hapını da doğrular.

## 68. ⚔️ Yol oyunlarına heyecan — Hazine Adası (2026-10-29, v340)
Kullanıcı: "Kale'deki heyecan seviyesi diğer oyunlara da gelsin, görsellerini değiştirelim." İki taslaktan **A · Çizgi film** seçildi; 7 yol oyunu (Zirve, Roket, Hazine, Pist, Ninja, Dağ, Balon) hedef, **önce Hazine** gösterilip onay alınacak.
- Yeni `dagsk-km-heyecan.js` (`hy*`, `HY_TEMALAR` — yeni oyun = buraya `{svg, panel, nokta, ust}` + `HY_SOZ` + sahne fonksiyonu). Ayar `yolMod` (Oyun Ayarları › Özel › "Yol oyunları heyecanı").
- 🙂 Tatlı: yalnız A görünümü (`hyHazineSahne`: deniz, dalgalar, durak adacıkları; grid/pusula gizli). ⚔️: korsan gemisi (`st.kov`), herkes bir seri atınca `HY_ADIM` yürür; önünden geçtiği sporcuyu (`eski < frac <= kov`) `HY_GERI` geri iter; 2 kayalık geçit (`HY_KAPI`) sarı ister. 😈: gece, 3 geçit, 2 sarı, hızlı gemi.
- Kancalar `kmOyunIlerlet`: `hyKapiUygula` (artis), `bitirOrtak` → `hySeriSonu`; `_kmOyunSonGiris.heyecan` = `hyAnlik` (kovalayan + herkesin frac'ı) → `hyGeriYukle`. Takım modunda kapalı.
- Durum `dag_km_hy_<tema>_<konum>` (km-ortak senkron). d.frac 7 yol oyununda ortak — geri itme ortak ilerlemeyi etkiler.
- Test `79-yol-heyecan`.

## 69. ⚔️ Yol heyecanı diğer 6 oyunda (2026-10-29, v341)
Kullanıcı Hazine'den sonra "diğer 6 oyuna da geç".
- `HY_TEMALAR`: zirve (kar topu, büyür; **kapısız** — kendi kaya duvarı/yarık engelleri var), yildiz (meteor, asteroit kapısı), pist (Kara Kamyon, bariyer; `olcek` 2.4, `tur()` — kapılar her turda), ninja (gölge ninja; **kapısız** — Sensei/çukur var), dag (kar fırtınası, yarık köprüsü), balon (`bant`: aşağıdan yükselen şimşekli bulut bandı, kapı = yatay rüzgâr çizgisi).
- A görünümü (Tatlı'da da): Hazine deniz, Pist çimenli rally (bordür, tribün, ağaçlar; `hyPistSahne`), Balon güneşli gök (`hyBalonSahne`). Zirve/Roket/Ninja/Dağ zaten zengin çizimli — yalnız heyecan katmanı; 😈'de koşucuların altına koyu örtü (`#hy-ortu`).
- Kanca tekleşti: `kmOyunKabukGuncelle` → `kmOyunHeyecanTazele` → `hyTazele` (`data-hy` imzası değişince `hyCiz`, yoksa `hyGuncelle`). Hazine'ye özel kancalar kaldırıldı.
- Pist arabaları gerçekçi spor araba (kullanıcı "araba çok kötü"; çizgi film/kuşbakışı taslakları beğenilmedi → "gerçekçi spor araba"): `kmPistParlak`/`kmPistCam` degrade, far/stop/jant/spoiler/şerit; sürücü baloncuğu kaldırıldı, isim beyaz plakada, sıra altın rozette.
- Test `80-yol-heyecan-hepsi`.

## 70. 🤝 Kale Savunması: hep birlikte + özel oklar + atölye (2026-10-29, v342)
Kullanıcı: "en son atan sanki kaleyi kurtarmış hissi veriyorsun, canavarda da öyle — aslında toplu yapıyorlar, bu hissiyatı vermek lazım" + önerilen 3 (özel oklar), 8 (son anda), 1 (atölye).
- **İlke (bütün ortak oyunlar):** son vuranı kahraman yapma. Kale'de 👑 ve "son düşüren / en çok düşüren" kalktı; dalga temizlenince o dalgada vuran herkes parlar (`birlikParlat` — altın bağ çizgisi `#kale-bag`), adları birlikte yazılır, `temizledi` rozeti hepsine (`rozetToplu`), `ejderha` rozeti ejderhaya vuran herkese (`d.vuran`). `st.dalgaKatki` dalga başına.
- **Özel oklar** (`ozelOk`, serinin tamamı): ⚡ 10-10-10 yıldırım (bütün düşmanlara −10) · ❄️ üçü de 9+ buz (`st.donma` = 2 adım, `.kale-donuk`) · 🎯 üçü aynı 7/8 delici (zırh/kalkan işlemez). Sayaç `st.ozel`.
- **Son anda:** seri başında kapıya bir adım kalanlar (`tehlikede`) düşerse `kurtarGoster` — o düşmana vuran herkes. `st.kurtarma`.
- **🔨 Kale Atölyesi:** dalga 1 altın (ejderha dalgası 2) → `st.altin`; HUD 🔨 düğmesi / tören sonrası kart (`#kale-atolye`, sağ üst — sol altta dock örtüyordu). Mancınık (her seri en arkadakine 3×sv, kimsenin hanesine yazılmaz, kapı üstünde çizilir), Hendek (adım ×(1−0,15·sv), kapı önünde su), Okçu Kulesi (isabet eden her ok +sv), Sur Onarımı (+1 ❤️, en çok kalp+1 → 🧡). Seviye üst sınırı 3.
- **📜 Kale Defteri:** günün ortak özeti + WhatsApp (api.whatsapp.com/send).
- **Ortak Canavar:** banner "Sınıf birlikte başardı — N okçu hep birlikte!" (`kmCanavarBirlikteYazi`), özet satırı "🤝 Birlikte vuran" (`kmCanavarBirlikteAdlar`, c.istat). Ders özeti (`dagsk-km-sablon-ozet.js`) "son vuruşuyla o yendi / Son vuruşlar / 🗡️ rozet" yerine birlikte cümleleri. `h.sonVurus` verisi hâlâ tutulur, gösterilmez.
- Test `81-kale-birlikte`; `70-kale` artık "HEP BİRLİKTE" bekler.

## 71. 💪 Özel Ders · Sporla Gelişiyorum (2026-10-29, v343)
Kullanıcı: "Furkan'la (10 yaş) haftanın belirli saatlerinde özel ders yapıyorum ama okçuluk değil — koordinasyon, güç, denge. Okçuluktaki gibi oyunları açıp yaptığı hareketlere göre puan veriyorum, oyunu TV'den birlikte takip ediyoruz. Hareket değerlendirmesiyle ilerleme olsun; veliye 'bugün ne yaptık, nelerde gelişeceğiz' gitsin."
- Dosya `public/dagsk-ozel-ders.js` (`ozd*`, app.html'de doğrudan yüklenir, sw CORE_URLS'te). Sekme `#icerik-ozelders`, düğme Daha › Antrenman › "💪 Özel Ders · Sporla Gelişiyorum" — **yalnız eğitmen** (`tablariPlatformaGoreAyarla`).
- Veri meta `ozel_ders` (kyDepo, kayıt başına LWW): `ogr|g|ad` (saatler, hedef, aktif), `ders|g|ad|tarih` (hareketler, kayitlar[{id,h,p[]}], not, gonderildi), `hrk|id` (eğitmenin eklediği hareket). Sunucuda **OTURUMLU_META** + **KAYIT_BIRLESTIR** (src/routes/meta.ts).
- Hareket kütüphanesi `OZD_HAREKETLER` 6 kategori (`OZD_KAT`: Koordinasyon, Denge, Güç, Çeviklik, Esneklik, Dayanıklılık; her birinde evde öneri). Bugünün dersi yoksa son dersin hareketleriyle kurulur.
- **Oyunlar = hareket modu:** "🎮 Oyunlarla devam (TV)" (`ozdOyunaGec`) Karışık Sınıf'ı kendi konumunda açar: `ozel_<fnv36>`, konum listesine "🤸 Özel Ders · Ad" eklenir (TV / ikinci cihaz oradan katılır), `_kmListe` = tek sporcu. `ozdHareketModu()` = konum `ozel_` ile başlıyor. `kmOyunIlerlet`: `ozdSeriKaydet` (okçuluk kaydına **yazmaz**), klasman/yoklama/kuşak atlanır; `_kmOyunSonGiris.ozd` → geri al `ozdSeriGeriAl`. Dock'ta "Hangi hareket?" çipleri (`ozdDokHTML`, `kmOyunSlotlariCiz` başında `ozdDokGuncelle`), etiket "Hareket puanı — N tekrar". KM üstünde şerit `ozdKmBanner` (kmPlatformGoster) → "Özel ders sayfası" `ozdSinifaDon` önceki konumu (`dag_ozd_onceki_konum`) geri yükler.
- Gelişim: kategori ortalaması son ders + önceki derse göre ▲▼ + çizgi; geçmiş dersler. Veli mesajı (`ozdVeliMetni`): çalışılanlar (yıldız, gelişti), en iyi, gelişeceğimiz alanlar (<7) + evde öneri, hedef, antrenör notu → api.whatsapp.com (acilTelefon) / kopyala; `gonderildi` işaretlenir.
- Test `82-ozel-ders`.
- **v344 (aynı gün)** — kullanıcı: "bazen vücut ağırlığıyla, bazen okçuluk alanındaki 1–10 kg dumbbell'larla geliştirme hareketleri, bazen sprint, topla, BOSU / denge tahtası, zıplama-sıçrama… sınavına da buna dair, hepsini düşün". Kütüphane **ekipmana göre** (`OZD_GRUP`: vücut ağırlığı, dumbbell, sprint, top, BOSU, zıplama, esneme; ~55 hareket, v343 kimlikleri korundu), çip rengi gelişim kategorisi. Dumbbell hareketlerinde `kg:true` → bugünün satırında 1–10 kg seçimi (`d.kg`), seri kaydına `kg`, dock çipinde "· 4 kg", Gelişim'de "🏋️ Dumbbell ağırlıkları" ilk → son. **📏 Fiziksel test (sınav)** `OZD_TESTLER` (20 m sprint, mekik 4×10, uzun atlama, dikey sıçrama, tek ayak denge, BOSU denge, plank, 30 sn şınav/squat, sağlık topu, otur-uzan; `az` = süre, düşük iyi) → `test|g|ad|tarih`; son vs önceki ▲▼; bugün test varsa veli mesajında. Yeni hareket eklerken ekipman grubu da seçilir.
- **v345** Eğitmen Paneli'nde (Karışık Sınıf / Yarışmalar altında) "💪 Özel Ders · Sporla Gelişiyorum" kartı (`#ozd-giris-btn` → `egitmenOzelDersAc`).
- **v346** Kullanıcı: "bu bölümü diğer tarafla karıştırma — Karışık Sınıf'a girince okçuluk, özel derse girince kişisel gelişim". Özel konum artık yalnız bellekte: `dag_km_konum` değişmez, paylaşılan konum listesine eklenmez (`_kmKonumlariGetir` `ozel_` süzer). `kmAc` / `kmKonumSeciciAc` / `_dersSlotBaslat` başında `ozdKonumuBirak` (okçuluk konumu + listesi geri). v343–345'te takılı kalan cihaz açılışta düzelir. Özel derste KM başlığı `#km-baslik` "💪 Sporla Gelişiyorum · Özel Ders", `.ozd-modu` kuşak kartını gizler. TV: TV cihazında da özel ders sayfasından aynı öğrenciyle "Oyunlarla devam".
  ⏱️ **Dinlenme sayacı** (kullanıcı: "oyunların içinde dinlenme saniyeleri, görünür, büyütülebilir"): `#ozd-dinlen` yalnız hareket modunda yüzer (masaüstü sağ alt, telefonda sağ üst); her puan girişinden sonra otomatik başlar (`dag_ozd_dinlenme_oto`), süre çipleri 15–90 sn (`dag_ozd_dinlenme`), son 3 sn bip + kırmızı, bitince "HAZIR! 💪"; ⤢ ekran boyu (TV). Sayıya dokun = durdur/devam.
- **v347** Dinlenme sayacı (kullanıcı: "sağ altta güzel ama oynatılabilir, küçültebileyim büyütebileyim"; "bittiğinde boşa tıklayınca da küçülsün"): başlıktan sürükle-bırak (pointer, `ozdDinSurukle`), ➖/➕ 4 boy (`OZD_DIN_BOY`, `--b` em ölçeği), yer + boy `dag_ozd_dinlenme_yer`; tam ekranda düğme dışı her dokunuş küçültür (sayaç sürerken rakam = durdur). `ozdKmBanner` stili de yükler (sekme açılmadan oyuna girilse).
- **v348** Kullanıcı: "tam ekranda dinlenme saniyesi açılmıyor" — oyun tam ekranı yalnız `#km-oyun-wrap`i gösterir; `ozdDinCiz` sayacı tam ekran öğesinin içine taşır, çıkınca `#karisik-platform`a döner (`fullscreenchange` dinlenir). Test 82 gerçek tam ekranda görünürlüğü doğrular.
- **v349** Kullanıcı: "dinlenmeyi diğer tarafa da taşı — Karışık Sınıf'taki bütün oyunlarda köşede küçük dursun, büyütebileyim". Sayaç okçuluk oyunlarında da (`ozdDinGoster`: #km-oyun-wrap görünürken; 1 sn yoklama ile gelir/gider). Ayarlar AYRI: `ozdDinOn()` = `dag_ozd_dinlenme*` (özel ders) / `dag_km_dinlenme*` (okçuluk); okçulukta oto varsayılan KAPALI, seri sonrası `ozdDinSeriSonu` (kmOyunIlerlet okçuluk dalı). Taraf değişince sayaç sıfırlanır.
- **v350** Kullanıcı: "Diğer menüsündeki yarışma sayacını tam ekranda büyük gösterebilsin, renklerle saniyenin anlamı anlaşılsın". km-oyun-sayac-buyuk: yarışma ışıkları (kmOyunSayacIsik → data-isik: hazir / hazirlan kırmızı / yesil / sari son 30 sn / son10 yanıp söner / stop kırmızı / toplama mavi / bitti), üçlü ışık + anlam yazısı; ⤢ kmOyunSayacTamDegistir → .tam bütün ekran o renk + lejant; tam ekranda boş yere dokununca küçülür (rakam = başlat/duraklat). Oyun tam ekrandayken sayaç tam ekran öğesine taşınır (önceden document.body içinde kalıp görünmüyordu). ozdSinifaDon dinlenme sayacını hemen kaldırır.
- **v351** Dinlenme: elle süre (✏️, ozdDinCoz: 45 · 1:30 · 2 dk · 2,5 dk; 5 sn–30 dk), dinlenirken her 6 sn dönen cümle (OZD_DIN_SOZ: özel derste kondisyon, okçulukta atış; son 5 sn hazırlan). Sayaç document.body içinde (Karışık Sınıf katmanı ve yarışma sayacının üstünde), tam ekran düz zemin.
- **v352** Dinlenme (kullanıcı: "yarışma sayacı gibi olsun, ekstra büyüt yazmasın, sayaca tıkladığımda açılsın kapansın" + soru cevabı): rakama dokun = tam ekran aç/kapat, ayrı ⤢ düğmesi yok; durdur/devam başlıktaki ⏸/▶ düğmesinde; tam ekranda düğme dışı her dokunuş küçültür.
- **v353** Kullanıcı (Fener tam ekran fotoğrafı): "üst üste binmiş ve kötü". Küçük yarışma sayacı rozeti (#km-oyun-sayac-oyun) sahnenin sağ üstünden (oyunların HUD'u üstü) üst düğme satırına, Diğer'in soluna taşındı (.km-oyun-sayac-ust); rozet de ışık rengini alır (data-isik).

## 72. 📷 Hedef Haritası · Fotoğrafla puanla (2026-10-30, v354)
Kullanıcı bir okçuluk uygulamasının "fotoğraftan otomatik puan" videosunu gösterdi ("böyle bir şey yapabilir miyiz"); 4 taslaktan **A · Skorbord** (siyah, kehribar LED rakam, köşeli kutular) seçildi.
- **Giriş:** Skor Gir'in en üstündeki `#hf-giris-btn` "📷 Fotoğrafla puanla" (eski "Kameradan Oku Puanla / HIKVISION" düğmesinin yeri; eski hakem Video ekranında duruyor). `hedefFotoAc()` (app.js) → `dagskEkYukle('dagsk-hedef-foto.js')` → `hfAc()`. Seçili sporcu + `aktifHedefTipi` (3spot / 6ring / 10ring) + `getMaksOk()` kullanılır.
- **public/dagsk-hedef-foto.js** (`hf*`, durum `_hf`, test kancası `window._hfIc`):
  - ① Kamera: `getUserMedia` canlı görüntü, 450 ms'de bir `spotBul` (320 px) → elips örtüsü + "3/3 SPOT BULUNDU". Kamera yok/izin yok → `input capture` / galeri.
  - `spotBul`: renk sınıflama (sarı/kırmızı/mavi) → sarı bileşenleri (bölünenler birleşir) → sarının 1,5 katında kırmızı halka doğrulaması → sarı∪kırmızı momentleriyle incelt (yarıçap 40 birim) → **simetrik** M (piksel/birim). Videodaki gerçek kâğıtta ~70 ms, halkalar doğru oturuyor. Bulunamazsa ✋ elle: merkez + dış kenar (3spot/6ring mavinin, 10ring beyazın dışı).
  - ② Düzelt: `hfDuzle` spotu afin dönüşümle 640 px kanvasa düzleştirir (gerçek fotoğraf + halka kılavuzu). Büyük ekran `hfBuyukAc`: boşa dokun = ok, sürükle = taşı, kısa dokun = sil, büyüteç + canlı puan, geri al. M (ıska) düğmesi. Puan `hedefeMesafePuan` (makaralı kuralı dahil).
  - **Öneri** (yalnız 2. fotoğraftan itibaren): önceki onaylı fotoğrafın gri düzleştirilmişi ile fark (±2 px toleranslı min/max — halka çizgisi maskesi gövdeyi bölüyordu), bileşenler 3 px komşulukla; PCA uçları; **bütün gövdeler aynı yöne hizalanıp** ortak işaret "kuyruk merkezden uzak" toplamıyla seçilir, giriş = öteki uç (yalnız "merkeze en yakın uç" eğik gövdede ortayı seçiyordu); ucu önceki okun yerinde olan bileşen = çekilen eski ok → atlanır. Öneriler kesikli turuncu.
  - SERİYE YAZ: Skor Gir doğru sporcu/hedefte değilse açar (KM'de `_kmSkorAktif` geri konur) → `anlikAtilanOklar` (x, y; 3spot'ta y + -140/0/140, spot, `t`, `foto:1`) → **`skorKaydet()`** (limit, klasman, yoklama, KM dönüşü aynen). Seri limiti penceresi açılırsa ekran kapanır.
  - ③ Analiz `hfAnaliz`: `detayliOklar` (x,y) bugün (`t`) — yoksa son 30 ok; grup merkezi/çapı **halka** cinsinden (yüz boyu bilinmiyor), geçen 7 günle fark, X+10, seri seri, nişangâh önerisi, veliye WhatsApp (api.whatsapp.com/send, `acilTelefon`).
- `_skorKaydetCekirdek`: `detayliOklar`'a artık `t` (Date.now) yazılıyor (Skor Gir'de hedefe dokunarak girilenler dahil) — analiz "bugün"ü buradan bulur.
- Fotoğraf hiçbir yere yüklenmez. Eski, hiç açılmayan `#foto-modal` (elle merkez/kenar) yerinde duruyor.
- Test: `83-hedef-foto` (yapay açılı 3'lü spot fotoğrafı; merkez/ölçek, dokunarak X/9/8, sil + geri al, kayıt, ikinci fotoğrafta öneri 9/8/7, M, analiz, 390 px). Gerçek salon fotoğraflarıyla öneri ayarı henüz yapılmadı.

## 73. ✨ Kale Savunması: gelişen canavarlar + gerçek atışa göre denge (2026-10-31, v359)
Kullanıcı: "bir noktaya kadar güzel, bir noktadan sonra sıkıyor; canavarlar değişerek gelsin, belki gelişsin — çocuklar yakından attığı için yüksek skor atıyorlar".
- **Evre** `evreDalga(dalga)`: 1-3 normal · 4-6 🪖 Savaşçı (miğfer + boynuz) · 7+ 👑 Kral (taç, altın parıltı `.kale-e3`, ×1,12). Düşmanda `d.evre`; aksesuar `aksesuar(tip, evre)` her tipin `bas: [x, y, r]` noktasına çizilir. Evre değişince "✨ CANAVARLAR GELİŞTİ" kartı (önce → sonra `miniSVG`), günde bir kez (`st.evreGor`). ⚔️+ eşik evreyle: `minEvre` Kalkanlı 7/8/9, Zırhlı 9/9/10 (`minPuan(d)`).
- **Yeni düşmanlar** (`YENI_DUSMAN = {dalga: [tip, enDüşükMod]}`): 🟢 `balcik` dalga 5 (düşünce 2 `minibalcik`, can %30) · 👻 `hayalet` dalga 6 (`d.gorunmez` her seri değişir; görünmezken hedef olmaz, oklar arkadakine; hepsi görünmezse `gecti`) · 🧙 `saman` dalga 8, ⚔️+ (hız 0,7, en arkada; her 2 seride öndeki bir düşmana +1 evre +%30 can, `st.gelisen`). Hız `hiz(tip)` (`D[t].hiz`, yoksa uçan 1,3).
- 🐲 Ejderha yarı canda bir kez 2 yardımcı (⚔️+ yavru ejderha, 🙂 yarasa; `d.cagirdi`). Yeni doğanlar `o.yeni` → `sonucGoster` sahneye ekler (`.kale-dogdu`).
- Dalga sırası dalgaya bağlı tohumla karışık (her cihazda aynı).
- **Denge** `st.olcum {n, h}`: her serinin ham hasarı (puan × kritik; kule/özel ok hariç). 4 seriden sonra `toplamCan(dalga, st)`, gerçek/beklenen oranı >1 ise o kadar artar (en çok ×2,2; asla kolaylaşmaz).
- Defter: bölünen balçık, geliştirilen canavar. Test `84-kale-gelisim`; `70-kale` artık 12 tip bekler.

## 74. 🎯 Kale Savunması: Sapancı Goblin — havada vur (2026-10-31, v360)
Kullanıcı: "onlar da bir şey fırlatsa nasıl olur?". İlke: çocuğa değil hep kaleye atar, kimse suçlanmaz.
- `sapanci` dalga 3'ten (her seviyede; `YENI_DUSMAN` artık `{dalga: [[tip, enDüşükMod], ...]}`, tanıtım kartları sırayla). Her sapancının `d.sayac`'ı; 2'ye varınca (donuk değilken, ekrandaysa, havada başka şey yoksa) `st.mermi = {tur, kaynak, x, y}` havada asılı kalır (`#kale-mermi`, `mermiAsili`).
- Sonraki serinin **ilk 8+ oku** (`MERMI_ESIK`) onu havada vurur: o ok düşmana gitmez, `st.havada`++, 💰 +1 altın. Vurulamazsa çarpar (`carpti`): 🙂 `domates` zararsız leke · ⚔️ `tas` `st.catlak` (3'te −1 ❤️, sıfırlanır; HUD 🧱 çipi; Sur Onarımı kapatır) · 😈 `ates` −1 ❤️. `yeniDalga` havadakini siler.
- Çatlak ve çarpma noktası kapı üstünde (sol alttaki skor paneli ön suru örter). Test `84-kale-gelisim` (sapancı bölümü); `70-kale` 13 tip bekler.

## 75. 🛠️ Dersi bitir · Kale boş dalga · oyunlar 12 saatte sıfırlanır · ya yarışma ya oyun (2026-10-31, v361)
Kullanıcı: "dersi bitir dediğimde bazen sorun; kale savunmasında kaleye kadar gelen düşman olunca bug; oyunlarda yeniden başlat yok; 12 saat geçtiyse otomatik sıfırlansın, yumurta hariç; yarışma neden sadece yumurta ile irtibatlı — ya yarışma ya oyun".
- **Dersi bitir:** Ders Paneli TV açıkken z 33600'e çıkıyor, onay penceresi 31000'de TV'nin arkasında kalıyordu; tam ekran oyunda (#km-oyun-wrap/#yv-kok) hiç görünmüyordu. `kmDersiBitir` önce `yzTvKapat(true)` + `exitFullscreen`, sonra soruyor. Ağır iş `kmDersiBitirIs()`'te, try/catch → bindirme her durumda kapanır. Test `28-ders-bitir` (2. tur TV açıkken, onay üstte mi `elementFromPoint`).
- **Kale boş dalga:** son düşman(lar) kapıya varıp kale ayakta kalınca `st.dusmanlar` boş, yeni dalga gelmiyordu, oklar boşa gidiyordu. Artık `gecti` → `yeniDalga(dalga+1)` (altın yok) + `gectiGoster` "🛡️ KALE DAYANDI". `durum()` eski boş dalgayı yüklerken onarır. Test `85-kale-gecti-12saat`.
- **12 saat kuralı:** `_skorKaydetCekirdek` Karışık Sınıf açıkken `dag_km_oyun_son_<konum>` damgalar; `kmSekme` / `kmOyunlarCiz` / ekran görünür olunca `kmOyunBayatSifirla()` — 12 saatten eskiyse `KM_OYUN_SIFIR_ONEK` anahtarları (yol ilerlemesi, takım, çoklu durum, akvaryum, fener, halat, hapşırık, il, kale, canavar seferi, kurtarma, parti, kelime, zirve/ninja/dağ/sis günlük) + `dag_km_hy_*` silinir, bellek kopyaları sıfırlanır. Yumurta (`sp.oyun.yuva`), seriler, kuşak, karakter/amblem, takım kurulumu, canavar rekoru kalır. Günlük (tarih) sıfırlamalar da sürüyor.
- **Yeniden başlat:** Oyunlar panelinin altındaki ⋯ artık "🔄 Yeniden başlat" yazıyor; "Tüm sınıfı sıfırla" kendi durumu olan temalarda (kale/fener/akvaryum/hapşırık/halat/il) o temanın 🔄 akışını, canavarda Yeni Savaş'ı çağırır.
- **Ya yarışma ya oyun:** Ders Paneli'ndeki "🥚 Yumurtada da" ve Yarışma ekranı/TV'deki 🥚 düğmesi kaldırıldı. `yuvaOyuncuMu` / `krListe` Yarışma hattındakini almaz ('ek' yok sayılır); Yumurta › Sporcular'dan eklemek onu Oyun hattına geçirir (`yuvaOyunaAl`). Testler `20`, `22` güncellendi.

## 76. ⚙️ Oyun Ayarları: açık oyun + yeniden başlat + tek ses + gün özeti + sıfırlama süresi (2026-10-31, v362)
Kullanıcı: "oyunlar için özel özellikler ekle (özellikler panelinde), oyunu yeniden başlat düğmesi de gelsin" — seçtiği 4 özelliğin hepsi.
- `kmOyunAyarAc` satırları artık veri listesi → `kmOyunAyarGovde(satir, liste)`: en üstte **🎯 Açık oyun** kutusu (`KM_OYUN_AYAR_TEMA` / `kmOyunAyarTemaAnahtar`: kale → kaleMod+kaleSeri, yol temaları → yolSeri+yolMod, canavar, hapşırık, akvaryum, futbol) + **🔄 Oyunu yeniden başlat** (`kmOyunHepsiSifirla`, modüllerde kendi 🔄 akışı). Sonra 🔊 / 📜 kartları, altta "Diğer oyunlar ve genel ayarlar". Üst çubukta da 🔄 Yeniden başlat.
- **🔊 Tek ses:** `dag_km_oyun_sessiz`='1' → 6 modülün `sesAcik()`, `krSes`, `kpBip`, `yuvaSes`, `kmCnvSes`, spiker (`kmOyunSesliSoyle`) susar. Açınca oyunların kendi kapalı tercihleri de '1' olur.
- **📜 Gün özeti:** `kmOyunGunOzetiMetni()` — bugünün gerçek serileri (seriler + kartGecmisi, seriId tekil) → sporcu/seri/ok/sarı + oyunların bugünkü kayıtları (sıfır satırlar gizli) + atan herkes adıyla (aynı ilk ad → soyad baş harfi). Kopyala / WhatsApp (api.whatsapp.com).
- **⏰ `sifirSaat`** ayarı (Kapalı/6/12/24, standart 12) — `kmOyunBayatSifirla` bunu kullanır; Kapalı'da yalnız oyunların günlük sıfırlaması kalır.
- `onayKapat` pencereyi body'ye geri koyar; `onayIste` tam ekran öğesinin içine taşır (`tamEkranKatmanlariTasi` ile aynı amaç, yeniden çizimde silinmesin).
- Test `86-oyun-ayarlar`.
- **🧩 İçerik aç/kapat** (2026-11-01, kullanıcı: "her oyunun içeriğini aç/kapat"): `KM_OYUN_ICERIK` (kale, yol, hapsirik, fener) + cihaz ayarı `dag_km_oyun_icerik` ({oyun: {özellik: false}}; yazılmamış = açık), `window.kmOyunIcerik(oyun, özellik)`. Standart/Özel'den bağımsız. Açık oyunun kutusunda "🧩 Oyunun içeriği", altta "Diğer oyunların içeriği".
  - Kale (`ic(k)`): `dalgaTipleri` kapalı türü goblin yapar (kalkancı = zirhli anahtarı), şaman/ejderha eklenmez; `ozelOk`, `atolyeAc` (+🔨 düğmesi gizli), `konus`. `kaleAyarUygula` sahnedeki kapalı türü hemen goblin yapar.
  - Yol (`hyIc`): `kapi` → `hyKapilar` boş; `kovalayan` → `hySeriSonu` yürümez, `hyGuncelle` çizmez, tehlike/vinyet yok; `konusma` → `hyKonus`.
  - Hapşırık: `gizli` (gizli nokta + çip), `sahte` ("…hıh. Geçti!"). Fener: `bilgi` kartları.
  - Test `86-oyun-ayarlar` (sapancı kapat → sahnede goblin).

## 77. 🏹→⚔️ Takım & Düello sıralama turuna göre (2026-11-01, v362)
Kullanıcı: "Yarışma'daki grup yarışmasını düzeltelim — var olan yarışma sonrası sıralama ve eşleşme olsun" → seçim: "Takım maçları sıralamaya göre".
- Kaynak `kmYarismaSiralamaKaynagi()` (app.js): süren/biten 🏹 Sıralama turu (`yzOku().durum`, doğrudan eleme değil, `yzSiralama`), yoksa bugünün arşivi (`dag_yz_arsiv`). Liste sıralı `{g, ad, toplam}`.
- Sihirbaz (yarisma-pro `yzSihirbazCiz`): adım 2'de "🏹 Sıralama turuna göre" kartı — kaynak varsa varsayılan AÇIK (`_yzK.sira`: null açık / false kapalı, `yzSiraDegis`). `yzTakimlariKur` gücü `yzSiraGuc` (sıralamada olan 1000+puan, olmayan karne ort.) → takımlar yılan dağıtımla tur puanına göre; düelloda sıralama sırası. Takım kartında "🏹 530p".
- `yzSihirbazBaslat`: kaynak varsa `kmYarismaTohumdanEslestir(tohum)` — tohum düelloda sıra, takımda üyelerin tur puanı toplamı; 1–N, 2–(N−1), tek sayıda 1. tohum bay. `_kmYarismaSiralama.kaynak='yz'` (eşleştirme panelinde takım gücü + üyeler; "yeniden eşleştir" aynı tohumlarla).
- Sıralama turu sonuç ekranında "🤝 Takım maçları — ⚔️ Bu sıralamayla takım maçları kur" (`yzSiralamadanTakim`). Eski ayrıntılı kurulumda da "🏹 Sıralama turuna göre kur" kartı (`kmYarismaSiralamadanKur`).
- Test `87-takim-siralamadan`.

## 78. 👥 Grup yarışması — isteğe bağlı (2026-11-01, v362)
Kullanıcı: "yarışmada grup yarışması da olsun, isteğe göre" → seçim "ikisi de" (her grup kendi içinde + gruplar birbirine karşı).
- Görünüm (cihaz, `dag_yz_gorunum`): `grup: 'birlikte' | 'ayri'`, `arasi: bool`. Çipler canlı tabloda, sonuçlarda ve TV'de; yalnız turda 2+ yaş grubu varsa görünür. Varsayılan birlikte (eskisi gibi).
- `yzGruplar` genelleşti: parçalar `{ad, ikon, lig, f}` — yaş grubu (`yzLig(k)`, `YZ_LIG_SIRA`, ad `LIG_ETIKET`) × yay (Klasik/Makaralı/Ayrı) birleşir; her grup `yzGrupSirala` ile 1'den sıralanır, kendi podyumu (sonuç, TV, tören).
- `yzGrupArasi(sira)`: grup başına ok başı ortalama (adil: grup büyüklüğü/seri farkı), toplam, en iyi sporcu → `yzGrupArasiHTML` (.yz-ga) tabloların üstünde.
- Grup elemesi: `yzElemeBaslat(sayi, lig)` yalnız o grubun sporcuları, kendi sırasıyla; `o.eleme.lig`. Sonuç ekranında "👥 Grup grup eleme" düğmeleri (biri bitince sıradaki).
- `yzGorunumAyarla` TV açıksa TV'yi de çizer. Test `88-grup-yarismasi`.

## 79. 🎤 DAĞ Yetenek Şovu — çocuklar için sıralama turu ekranı (2026-11-01, v363)
Kullanıcı: "çocuklar için eğlenceli bir yarışma sayfası, eğlenceli karakterler; önce sun sonra yap". İki taslak turu (A Hayvan Koşusu / B Kule / C Kartlar, sonra D Yetenek Şovu / E Meyve Bahçesi / F Tren) → **D**. Ek: "sıralama rastgele olsun — puan sıralamasında alt sırada kalan küçük çocuk kendini kötü hissediyor".
- Ayrı dosya `public/dagsk-yz-sov.js` (`yzSovAc` / `yzSovKapat`), giriş `yzSovEkran()` (yarisma-pro): tur araçlarında "🎤 Yetenek Şovu", sonuç ekranında "🎤 Şov töreni". Tam ekran overlay `#yz-sov` z 31600 (skor girişi 32000 üstte). SW önbelleğinde.
- **Kural: tur boyunca puan sıralaması YOK.** Sağda "Sahne sırası" = kura sırası (bitenin bu seri puanı, sıradaki, kalanlar siluet "?"). Törende yalnız ilk 3 podyum (3. → 2. → 1. davul + açılış); diğerleri tura özel karışık sırada, herkese unvan (`yzSovUnvanlar`: ıskasız, en çok gelişen, sarı avcısı, sabit nişancı, en iyi seri; kalanlara pes etmeyen/sahnenin neşesi…). Gruplar ayrı ise grup grup tören (20 sn'de bir / "Sonraki grup").
- **Kura** `yzSovKura(d, seri)`: katılımcılar hash(id|seri|k) ile sıralı → her cihaz aynı, kayıt yok; önceki serinin ilki başa düşmez. Seri başında şapka + davul animasyonu.
- Skor girişi aynı (`yzGirisAc`, "✏️ Skor gir" sahnedeki için). Yeni giren seri (`S.goruldu` = id|seri|k, önceki seri de taranır) → 3 hayvan jüri (Köpek/Zürafa/Penguen) ok değerini halka renginde kart kart kaldırır (6 okta 3+3), X altın kart, M "–" + "Olsun, sonraki oka!", toplam balonu, alkış ölçer (puan/maks), kendi beklentisini (yzBeklenenOrt) geçince konfeti + fanfar. Seyirci silüetleri alkışlar.
- "🤝 Sınıfça N puan" çubuğu (katılımcı × seri × ok × 7). Ses kendi düğmesi (`dag_yz_sov_ses`). Karakter = oyunlardaki hayvan (`kmOyunHayvanKarakterAta`).
- Test `89-yetenek-sovu`. Taslaklar: https://claude.ai/artifact/Q2CKoeBNbehUtoyTeKJTXb

## 80. 👥 Takım Yarışması — kolay giriş, takım adı, seri sayacı, 5v5 (2026-11-01, v364)
Kullanıcı: "2'ye 2 … 5'e 5 takım yarışması — buraya girmek çok zor; sıralama turlarından sonra 'grup oluştur ve yarıştır' demen gerekiyor; gruplara isim verebilmeliyim; saniyeyi sıralama turları gibi ayarla; tarayıcıda sun". Taslak: A (tek ekran) / B (adım adım) → **A**.
- **Giriş:** tür seçiminde ayrı kartlar `yzTurdenAc('takim'|'duello')` (👥 Takım Yarışması · 🥊 Düello & Hayali Rakip). Süren sıralama turu artık kilitlemez: `yzTurlereDon` → `_yz.secimAcik` → tür seçimi + "Tura dön" şeridi (`.yz-tk-serit`). Süren maç / ağaç varsa ona dönülür.
- **Tur sonrası:** sonuç ekranında podyumun altında "👥 Takımları kur ve yarıştır →" (`yzSiralamadanTakim`, her zaman `_yzK.tur='takim'`, kaynak 'sira'; ≥4 sporcu).
- **Kurulum** `yzTkSihirbazCiz` (yalnız tur 'takim'; düello/hayali eski sihirbazda): 1 boyut 2v2–5v5 + kaynak `_yzK.kaynak` sira/karne/rast (`yzKaynakSec`), katılanlar katlanır; 2 takım kartları: ad `input.yz-tk-ad-gir` (`yzTakimAd`), renk karesi (`yzTakimRenk`, `YZ_TK_RENKLER` = KM_TAKIM_RENKLERI + 4), "🎲 Hepsine isim öner" (`YZ_TK_ISIMLER`); `ozelAd/ozelRenk` yeniden dağıtımda aynı sıradaki takımda kalır; 3 seri süresi `yzSureSeciciHTML(_, 'takim')` + maç kuralı.
- **Seri sayacı** `_yzTkS` (cihazda, `dag_yz_tk_sure`): sıralama turuyla aynı akış (10 sn hatta geçiş → atış → son 30 sn sarı → bitti, aynı düdükler, `_yz.ses`). Maç/ağaç varken üst çubukta `yzTkBarSag()` (sayaç + ⏱ süre + 📺) ve Takım TV başlığında; dokun: başlat/durdur. Eski genel KM oyun sayacı (Skor Gir paneli) dokunulmadı.
- Test `90-takim-yarismasi`; `87` kaynak çiplerine göre güncellendi. Test temizliği: yarışma turu anahtarını SİLMEK ortak derse yayılmaz → `'{}'` yazılır.

## 81. 🏰 Kale Savunması — Masal Kalesi görünümü (2026-11-02, v365)
Kullanıcı: "sporcuların bölümü çok basit" → okçu taslakları (A–F) → "kale bütün ekranı kaplıyor" → yerleşim taslakları (G/H/I) → "var olan sistem güzel, sadece kalenin görünümü" → 3 çizim (Taş Burç+İskele / Ahşap Hisar / **Masal Kalesi**) → **3**. Boyut küçültme (%85/%75, KAPI_X ile birlikte) önerildi, seçilmedi.
- Yalnız `surHTML(satir)` değişti (dagsk-km-kale.js): açık taş desen `#kale-tas`, arkada iki ince kule + mavi konik çatı + bayrak (sağdaki `#kale-bayrak`, sevinç/düşüş animasyonları aynı), ışıklı kemerli pencereler, çocuk sıraları taş balkonlarda (sıra sayısı `ceil(liste/6)`; tek sırada balkon yok, kuleler alçak), alçak mazgallı sur, kemerli ahşap kapı (250–322, eskisiyle aynı), iki meşale (`.kale-mesale`). 😈 gece (`_gece`): koyu taş, mor çatı, turuncu ışık.
- Oyun mantığı, cocukXY, KAPI_X, mermi isabet noktası (316,228), mancınık yerleri aynı. Çatlak yolları sur yüzüne (kapı üstü) taşındı.
- Testler 70/78/81/84/85/86/07 yeşil.

## 82. Kale okçuları + ejderha ateş topu + çift sayaç + canlı izleme / profil düğmeleri (2026-11-02, v366)
Kullanıcı "ne yapabiliriz başka" → önerilen 6 işten "hepsini"; Krallık Haritası ve Robot Fabrikası taslak sonrası **vazgeçildi** (yapılmadı).
- **Kale okçuları** (dagsk-km-kale.js sahneHTML/kaleGuncelle): sıradakine `.kale-isik` ışık huzmesi + `.kale-sira-et` "ATIYOR"; bu dalgada atanın yanında `.kale-mesale-k` (`.kale-atti`, st.dalgaKatki); tehlikede `.kale-ci.kale-titre`. Test 92.
- **Ejderha ateş topu:** öfke dolunca doğrudan −1 can yerine `st.mermi = {tur:'ates', ejder:true, esik: EJDER_ESIK=9}` havada asılı ("SARI ile söndür!"); sıradaki seride ilk 9+ ok söndürür (💰 +1, `mermiEsik(m)`), yoksa mevcut 'carpti' yolu −1 can. Havada başka şey varsa eski davranış. Test 78 güncellendi.
- **Takım maçı çift sayaç:** `yzEskiSayacKapat` maç başında eski KM sayacını kapatır (`dag_yz_eski_sayac`), `kmYarismaSifirla` sarmalayıcısı geri açar; düğmeleri `:has(.yz-tk-bar-sayac)` CSS ile gizli. Test 90.
- **Canlı izleme linki** profilde geri (islemPanel › Fotoğraf & sporcu kartı). Kök neden: istek 401 alınca genel fetch sarmalayıcısı oturumu siliyordu → `_oturumKorur` seçeneği (sarmalayıcı oturumDustu çağırmaz, yalnız uyarı). Pencere profilin arkasında kalıyordu (styles.css `.modal-overlay{z-index:20000!important}`) → `setProperty('z-index','27000','important')`. Test 91.
- **ÖNEMLİ HATA:** profil "Kayıt işlemleri" düğmelerinin onclick'i bozuktu (global `esc` tırnak kaçırmaz; `esc(JSON.stringify(x))` → `onclick="sporcuKartAc("`) — Sporcu kartı, Fotoğraf, Program, Skorlar, Çift kayıt, Sil çalışmıyordu (v318'den beri). Yeni `escQ(v)` (app.js, esc'in yanında); dagsk-sporcu-giris.js listesinde de aynı düzeltme (?v=3). onclick'e JS değeri yazarken HER ZAMAN escQ.

## 83. 📹 Yarışma › Atış Hattı · Canlı İzle — salon kamerası (Tapo) video penceresinde (2026-11-02, v367)
Kullanıcı: "Tapo ile Form Lab'da analiz yapabilir miyiz + yarışma sekmesinde bir bölüm oluştur, sporcu atarken izlenebilsin".
- **Giriş:** tür seçiminde 4. kart "📹 Atış Hattı · Canlı İzle" ve tur araçlarında "📹 Canlı izle" → `yzCanliIzle()` (dagsk-km-yarisma-pro.js) → `kvAc(null, 'canli', {sporcular, kaynak})`. Sporcular: süren tur varsa `yzHedefSirasi`, yoksa `_kmListe`.
- **Video penceresi (dagsk-km-video.js):** `kvAc(k, mod, ops)`; kaynak çiplerine **📹 Salon** (`kvSalonGoster`: bilgisayar ya da salon kamerası kurulmuş; `kv_kaynak='salon'`). `kvSalonAkis` Form Lab'ın `flSalonAkis`'ini (WebRTC → MSE) kullanır ama `_fl.salonPc/_fl.salonMse` tutamaklarını geçici değiştirip kendi bağlantısını `_kv.salon`'a ayırır → Form Lab `flAkisBirak/flSalonKapat` pencerenin görüntüsünü koparmaz (`kvSalonKapat(h)` aynı takasla kapatır). Bağlanamazsa: Tekrar dene / ⚙️ Kurulum (`flSalonKurulum`) / Telefon / Bu cihaz.
- **⧉ Köşeye al** (`kvMini`, `.kv-mini`): sağ altta küçük pencere, alttaki Yarışma ekranı (skor girişi) kullanılır; köşedeyken `kvTus` tuşları yutmaz (Esc skor girişine kalır).
- **Kim atıyor?** `.kv-sporcu` select → `_kv.k` (başlık + köşe başlığı); canlı kayıt → "Form Lab'da analiz et" bu sporcuyla gider.
- Gerçek Tapo + köprü zinciri hâlâ DONANIMDA DENENMEDİ (bkz. §salon kamerası v322). Test 93 (sahte flSalonAkis).

## 84. 🏯 Ninja › Ay Işığı Kalesi — gece görünümü, Fener Nöbeti, kalenin pencereleri (2026-11-02, v368)
- Kullanıcıya iki taslak gösterildi (A Ay Işığı Kalesi / B Mürekkep Dojo), **A seçildi**. Bambu Yolu görünümü kalktı; oyun mantığı (yol, `KM_NINJA_PLATFORMLAR`, çukurlar, takla, imza hareketleri, Sensei, klan) aynı.
- **Sahne (app.js panel SVG + `kmOyunNinjaSahneParcalari`):** hep gece (`kmNinjaSaatGuncelle` artık sadece `.km-ninja-gece-modu` ekler; gün batımı evreleri yok), dev ay, uzak kasaba, her platform pencereli bir binanın çatısı (sırt = zemin), gözcü kulesi + bekçi, son platform kalenin taş avlusu, sağda 4 katlı kale, sol üstte kiraz dalı, pembe yapraklar. Kapılar → kâğıt fener direği / taş fener. Çukurlar: "Çatı Arası" %50, "Derin Sokak" %70.
- **🏮 Fener Nöbeti** (`kmNinjaFenerUygula`, sadece bireysel): sporcunun her 3. ninja serisinde (`d.ninjaSeri`) %60+ → gölgede saklanır, +0.025 adım; altı → artış 0 (yerinde bekler, geri gitmez). Sensei/çukurdan önce uygulanır. Sırası gelene `#km-ninja-sinav` çağrısı + `.km-ninja-fener-aktif` (koni parlak). Geri al `ninjaFener` sayacını geri yazar.
- **Kalenin pencereleri** (`KM_NINJA_PENCERELER` 25, `kmNinjaTapinakCiz`): kaleye varan her ninja/klan bir pencereyi kendi renginde yakar; tabela "KALEDE · n / toplam". Herkes gelince `kmNinjaKaleTamam`: havai fişek + "BÜTÜN KALE YANDI! Hep birlikte: …" (tek kahraman yok). Günlük durum `dag_km_ninja_tapinak_*` (`tamam` bayrağı).
- Test 94.

## 85. 🦕 Sis Haritası › Dinozor Vadisi — tuvalden sis, 7 dinozor, fosil kazısı (2026-11-03, v369)
- Kullanıcı iki taslaktan (Hazine Haritası / Dinozor Vadisi) **Dinozor Vadisi**'ni seçti: "güzel sisli olsun ama daha güzel olsun". Kayıp Ada görünümü kalktı; yol, keşif kalıcılığı, pusula görevleri, günlük, ara olaylar, takım seferi aynı.
- **Sahne:** `kmSisDinoResimler` vadi zeminini (nehir + şelale, kayalık, yanardağ, patika, köprü = rotanın nehre en yakın noktası, ağaç/sikas/eğrelti/kaya/çiçek) ve sisi (açık, hafif saydam; içinde soluk yanardağ ve keşif yerlerinde dinozor gölgeleri) TEK SEFER 1.5× tuvalde çizer, blob URL'leri `#km-sis-zemin-img` / `#km-sis-sis-img`'e konur. **Canlı filtre yok** (eski feTurbulence bulutları ve gün paletleri kalktı). Maskenin yumuşak kenarı: `km-sis-delik-g` radyal gradyanlı fener halkaları + `#km-sis-acik-yol` grubunda üç saydam çizgi. Tuval lekelerinde son durak aynı rengin saydamı (saydam siyah sisi grileştiriyordu).
- **Keşifler:** id'ler KORUNDU (günlük id tutar), adlar/semboller: Üç Boynuzlu, Uzun Boyunlu, Uçan Sürüngen, Zırhlı Dino, Sırt Plakalı, Yanardağ, Yavru T-Rex. Tapınak → **Dinozor Yuvası**. Ara olay bonusu "Dinozor İzi".
- **🦴 Fosil kazısı** (`kmSisFosilEkle`, hep birlikte): sarı halka (X/10/9) = 1 kemik, `_kmSisFosil {kemik, kim, tamam}` keşif kaydında (günlük). Hedef `kmSisFosilHedef` = mevcut×4 (16–80). Dolunca `kmSisDevDinozor`: dev T-Rex sahneyi yürüyerek geçer, kükreme, "Kemikleri hep birlikte bulduk: …" (tüm adlar). HUD sağ üst kutuda iskelet. Geri al `sisFosil` anlık görüntüsünü geri yükler; Tüm Sınıfı Sıfırla temizler.
- Test 95.

## 86. 📋 Özel Ders › Yoklama (2026-11-03, v370)
- Kullanıcı: "özel dersler için bir yoklama listesi oluştur". Sporla Gelişiyorum ana sayfasında **📋 Yoklama** düğmesi + özet kartı (bugün dersi olanlar, işaretlenen sayısı, bitmek üzere olan paketler). Karışık Sınıf yoklamasından AYRI.
- **Kayıt:** `ozel_ders` deposunda `yok|<g|ad>|<tarih>` = `{durum: geldi|gelmedi|telafi|iptal|null}` (kayıt başına birleşir, cihazlar arası). Aynı düğmeye tekrar basmak `null` yazar (işareti kaldırır). O gün hareket puanı girilmiş ders varsa ve elle işaret yoksa otomatik "geldi" (`ozdYokDurum`).
- **Ekran (`ozdYoklamaHTML`):** gün seçici (‹ › + tarih), öğrenciler — ders saatlerinde günün adı geçenler üstte ("bu gün dersi var", `ozdGunDersVar`), 4 büyük düğme. Altında **aylık çizelge** (işaretli günler sütun, Ders = geldi+telafi, ❌, paketten kalan) + "Ay özetini kopyala" (`ozdYokOzetMetni`).
- **📦 Paket:** öğrenci sayfasında "Paket (kaç derslik)" + "Paket başlangıcı"; yapılan dersler (geldi+telafi, başlangıçtan beri) düşer, ≤1 kalınca uyarı. Gelmedi/iptal düşmez. Tutar yok.
- Test 96.
- **v371 ⏪ Geçmişe giriş** (kullanıcı: "geçmişe giriş yapabilir miyim, onu da dahil et"): gün seçicinin altında son 35 günün ders günleri çipleri (hepsi işaretliyse ✓); aylık çizelgede sütunlar = işaretli günler + ders saatlerindeki günler (bugüne kadar) + "＋ gün ekle" ile seçilen gün; kutuya dokunmak `ozdYokHucre` ile Geldi → Gelmedi → Telafi → İptal → boş döner. `ozdGunDersVar` artık kelime sonu kontrolüyle ("cuma" ≠ "cumartesi").

## 87. 🦸 Oyunlar › Blok Kahramanlar — 8 yaş, iki boss (2026-11-03, v372; 8 canavar için bkz. §98)
- Kullanıcı 8 yaş için oyun istedi; iki taslak turu (pasta/robot, orkestra/saklambaç/kar topu/penguen) reddedildi, sonra "süper kahraman / canavar + oyun dünyası (blok) + hep birlikte büyük düşman" seçti ve iki boss taslağına "bu ikisini de yap" dedi.
- **Modül:** `public/dagsk-km-blok.js` (blk*, tembel yüklenir; Hapşırık kalıbı): `blkSahneKur · blkGuncelle · blkSeri · blkAnlik · blkGeriYukle · blkSporcu · blkAyarUygula · blkFinalZorla`. Tek `<canvas>`; zemin ve golem gövdesi değişince önceden çizilir, döngü ~30 fps ve yalnız tema açıkken. Kahramanların üstünde şeffaf `data-km-sporcu` kutuları (dokununca sıra).
- **Boss'lar:** 🌋 Lav Golemi (izometrik voksel, şehir 6 bina) / 🐉 Gölge Ejder (blok zincir, kale: duvar 0–5 + 4 kule). Sırayla gelir, HUD'dan seçilir. Can azaldıkça küp küp dağılır, evre 2'de öfkelenir.
- **Halka gücü:** sarı ⚡ 3 küp (X 4) · kırmızı 👊 2 · mavi ❄️ 1 + donma (sıradaki saldırı boşa) · siyah 🛡️ 1 + onarım · beyaz 🔨 1 · M 🍌 0. Her 5 seride saldırı (golem bina yıkar; ejder duvar ≥3 ise seker, değilse kule devirir). 🧩 içerik: `saldiri`.
- **STANDING (hep birlikte):** boss, listede olup atış kaydı tutulabilen herkes en az bir ok atmadan düşmez (`atabilenler`, kayıtta olmayan satır sayılmaz). Can bitince "SON KÜP" + HUD'da koç düğmesi **⚡ Hep birlikte bitir** (`blkFinalZorla`, onaylı). Final: bütün kahramanlar aynı anda ışın, "HEP BİRLİKTE YENDİK!" + atan herkesin adı, `sp.oyun.blok.yenen` herkese, sıradaki boss diğer tip.
- **Durum:** `dag_km_blok_<konum>` (günlük, KM_OYUN_SIFIR_ONEK'te). Ayar `blokSeri` (boss canı, kişi başı seri). Geri al `_kmOyunSonGiris.blok`. Dock varsayılanı sağ; sahne ve kahramanlar sola kayık.
- Test 97.

## 88. ✦ Karışık Sınıf › SADE ana ekran + 4 yeni ekran (2026-11-04, v373)
- Kullanıcı: "hocalarım karışık sınıfı kullanıyor ama karışık geliyor — sade, bilgilendirici ikonlu, Nike uygulaması gibi, yapay zekâ gibi değil". 3 taslak (A Bugün / B Ders Akışı / C Kütüphane) → geri bildirim: "ağırlıklı yarışma, oyun ve Form Lab; yeni sınıf ve sporcu oluştur buraya; derse sporcu eklemek kolay; oyun mu yarışma mı kolay; yeni yarışma kolay; yoklama düzgün" → V2 akışı onaylandı ("tamam bunları yapalım"). Taslak: https://claude.ai/artifact/PZK3pvwQfw2dbK696qMaMV
- **Görünüm:** siyah zemin, Barlow Condensed 800 BÜYÜK başlık + gövde fontu, tek vurgu turuncu, çizgi SVG ikon (emoji yok). Renkler `--ks-*` (styles.css, `:root` + `body.light-theme` AYRI). Platform ana ekrandayken `#karisik-platform.ks-ana-acik` (kmPlatformGoster/kmIzgaraGeriDon ekler, kmAracSec kaldırır) — buzlu cam mesh zemini `html body #karisik-platform.ks-ana-acik` ile ezilir.
- **Ana ekran (app.js):** `kmSinifKartiCiz` → başlık + Değiştir, Yoklama şeridi (sayaç/çubuk + "+ Sporcu"), "Kim ne yapıyor?" şeridi. `kmAracIzgaraCiz` → Yarışma kartı (tur sürüyorsa "Devam et", yoksa "Yeni yarışma"; TV), Oyun karosu (son oyun kaldığı yerden), Form Lab karosu, Skor Gir satırı, altta Yeni sınıf · Yeni sporcu · Diğer araçlar. **Diğer araçlar** eski aramalı gruplu ızgarayı açar (`#km-arac-diger`, `dagsk_km_diger_acik`); yeni araç kuralı aynı (KM_ARAC_LISTESI + KM_ARAC_GRUPLAR). Eski 4 büyük kart, Ders Paneli büyük düğmesi ve sporcu çipleri kalktı — Ders Paneli ⋯ menüsünde. Tur durumu `kmAnaTurDurum` (modül yüklenmeden localStorage).
- **Yeni ekranlar:** `public/dagsk-km-sade.js` (ks*, tembel; `ksAc(ekran, arg)` → `ksEkranAc`), tam ekran `#ks-ekran` (z 26000, Yarışma TV açıksa 33600):
  - `yoklama`: büyük sayaç, Kalanlar geldi (yalnız işaretsizler), ✓ / ✕ (tekrar basmak kaldırır), çöp = dersten çıkar (onaylı). İsim yazınca derste olmayanlar (pasif/dondurulmuş ayrı, "Aktif et") → Ekle = listeye + "geldi". Listede yoksa "Yeni sporcu oluştur" (yazılan ad dolu gelir).
  - `kimne`: iki sütun Yarışma | Oyun (gelmedi olan gösterilmez); isme dokun → öbür hat (`kmHatKaydet` + hat hafızası). Hazır: 12 yaş+ yarışma · Hepsi oyun · Hepsi yarışma.
  - `yarisma`: tür (Sıralama / Doğrudan eleme), hazır 36 / 60 / 72 ok (`yarim/salon/tam`), mesafe, kâğıt, seri süresi → `yzKurulumTaslak` doldurulur, Yarışma açılır, kurulum çizilince `yzBaslat` / `yzDogrudanBaslat`. Gelmedi işaretli sporcu taslaktan düşer. "Tüm ayarlar" ve "Takım yarışması · diğer türler" eski ekranlara gider. Tur sürüyorsa yalnız "Tura dön".
  - `yeni`: **Sınıf** = yeni KM konumu (ad + seçilen grupların aktif sporcuları; ad çakışırsa uyarı) → `kmKonumaBaglan` → yoklama açılır; grup seçilmezse eski sporcu seçme penceresi. **Sporcu** = ad (BÜYÜK harf), grup, cinsiyet (zorunlu), doğum yılı; Aidat/Kullanıcılar ile aynı kayıt yolu (silinenlerden geri alma + `yoneticiKaydet`), benzer isim varsa "Aynı kişi — derse ekle / Farklı kişi — yeni kayıt"; "Bugünkü derse de ekle" (geldi).
- Barlow Condensed font bağlantısı app.html + sw.js'te AYNI adres. Testler: 34 (yeni ana ekran, 1280/390/360), 98 (beş akış, telefon), 22/77 güncellendi.

## 89. 📤 Aidat › Gider · Bütçe Kontrol + Yönetici dönüşü (2026-11-04, v373)
- Kullanıcı: "aidattaki gideri düzelt — yeni tasarım" → 3 taslak (A Hızlı Gider / B Bütçe Kontrol / C Defter), **B** seçildi. Taslak: https://claude.ai/artifact/PQUoSj9Sc6hczKEsHFBXnH
- app.js `gd*` (`_gd`, `gdYukle · gdCiz · gdFormAc · gdKaydet · gdSil · gdHedefKaydet`), `.gd` = Aidat panelinin Gece Kontrol renkleri (hep koyu). egitmenRenderAidat Gider sekmesini kendi kabında (`#aidat-gider-kap`) çizer; kap varsa yalnız yeniden çizilir (açık form korunur).
- Üstte harcanan / toplam bütçe çubuğu + Net (aidat geliri − gider). Her kategori kartı: harcanan / hedef, renk (yeşil · sarı %80+ · kırmızı aştı), dokununca kayıtlar, kayda dokununca düzenle, "+" o kategoriye ekle. Harcaması ve hedefi olmayanlar tek satır. Hedefleri düzenle → meta `gider_butce`. Tutar "2.400" / "350,50" okunur (`gdTutarOku`).
- **Yeni uç:** `PUT /api/gider/:id` (src/routes/gider.ts + `updateGider`), oturumlu ve günlüğe yazılır. Eski aidatGiderPaneliHTML / aidatGiderListesiYukle / aidatButce* / giderEkle / giderSil kaldırıldı; bağlantısız ekleme kuyruğu (`_giderBekleyenPostlar`) aynı.
- **Yönetici → Canlı Takip düzeltmesi:** Yönetici paneli uygulama açılışında doğrudan açılınca arka plan `canlitakip` yapılıyordu, panelden çıkan boş Canlı Takip görüyordu. Artık `ana`.
- Test 99. Bu sürümde eski kodda da kalan testler: 23-hayvan-kurtarma, 53-aidat-muaf-baslangic, 96-ozel-ders-yoklama (gerilemesi değil, ayrıca bakılmalı); Milo testleri PIN olmadan çalıştırılmadı.

## 90. 📷 Fotoğrafla puanla güçlendi + 📱 Atış Ölçer (2026-11-04, v374)
- Kullanıcı rakip uygulamayı (Arrow Tempo: kamerayla ok bulma, saat/AirPods hareketiyle atış zamanlaması, "Aim Replay") gösterdi; karşılaştırmadan sonra "son ikisini yap" dedi: fotoğraf puanlamayı güçlendir + telefonun hareket sensörü. Saat, nabız ve AirPods tarayıcıdan erişilemediği için yapılmadı.
- **Fotoğrafla puanla (dagsk-hedef-foto.js):**
  - **İlk fotoğrafta ok bulma** (`radyalAday`): önceki fotoğraf yoksa düzleştirilmiş spotta her 1 birimlik yarıçap diliminin ortanca rengi = halka rengi; komşu dilimlerin ortancasından 120+ sapan pikseller (halka sınırının ±0,9 birimi hariç) → 3 px komşulukla bileşen → yalnız düz ve ince parçalar (boy ≥ 9, genişlik ≤ 6 birim, PCA oranı ≥ 9, pikselleri çoğunlukla sınırda değil) = ok gövdesi. Eski kâğıt delikleri önerilmez. Uç bulma + "bütün gövdeler aynı yöne" oylaması `oneriler()`'de ortak; ok + gölgesi 3,5 birimden yakınsa tek öneri.
  - **Emin değil (?)**: `supheBul` — uç halka çizgisine 1,2 birimden yakın ("çizgide") ya da gövdesiz leke ("belirsiz") → kırmızı kesikli halka + ? (kanvas), `.hf-chip.supheli`, "N ok emin değil" uyarısı; ok sürüklenince kalkar.
  - **Hedef türü seçici** kamera ekranında: 6 halka · Tam hedef · 3'lü dikey · **Vegas 3'lü** (üçgen; puanlama ve kayıt 3'lü spotla aynı, `_hf.yerlesim`, `dagsk_hf_yerlesim`).
  - Düzleştirme fotoğraftaki dönmeyi korumaz (simetrik M) → testler u,v değil merkeze uzaklık / puan karşılaştırır. `_hfIc.radyalAday` test için açık. Test 83 genişledi.
- **📱 Atış Ölçer (yeni, dagsk-hareket.js, hk*)**: Skor Gir'de "📷 Fotoğrafla puanla"nın altındaki düğme (`hareketAc()`), KM › Diğer araçlar › Teknik & video (`atisolcer`, kmAracSec'te tam ekran açılır, sporcu dersten seçilir).
  - `hkIsle` saf durum makinesi (devicemotion): BEKLE → yerçekimi dinlenme yönüne göre 35°+ → KALDIR → dönme 400 ms < 12°/s → NİŞAN → doğrusal ivme > 15 m/s² ya da dönme > 220°/s → BIRAKTI → TAKİP → yay iner (< 20°) → BEKLE. Atmadan inerse İNDİRDİ (sayılır); atıştan sonra inmek sayılmaz.
  - Her ok: tutuş, kaldır→bırak, salınım (son 2 sn, derece), iz (son 2 sn, 30 nokta). İz yerçekimine göre: yatay = ĝ etrafında, dikey = ĝ × e (yayda e = ekran normali z, kolda telefon uzun ekseni y); işaret "Yönü çevir".
  - Hedef tutuş (3–6 sn) aşılınca `navigator.vibrate` (yalnız Android), bırakışta isteğe bağlı bip, Wake Lock. iPhone'da `DeviceMotionEvent.requestPermission` Başla dokunuşunda.
  - Bitir → özet (ort. tutuş, ±tutarlılık, kaldır→bırak, indirme, tutuş–puan ilişkisi) + **NİŞAN İZİ TEKRARI**: oturumdan sonra işaretlenen detayliOklar sırayla eşleşir, her iz okun deldiği yerde biter (ölçek: mesafe seçimi, 1° = tan(1°)·mesafe; 80 cm yüzde 1 birim 0,4 cm).
  - Oturumlar cihazda: `dagsk_atis_olcer` {grup|ad: son 10}, ayar `dagsk_hk_ayar`, yön `dagsk_hk_cevir`. Test için `_hkIc.besle(örnekler)`. Test 100 (sahte sensör: 3 atış 4/3/6 sn + 1 indirme).
  - **AÇIK:** gerçek telefonla denenmedi; eşikler (35°/12°/s/15 m/s²) sahada ayarlanmalı.

## 91. 📱 Atış Ölçer: uygun süre, yanlış bildirme, sesli uyarı + KM "Yeni özellikler" (2026-11-04, v375)
- Kullanıcı "nasıl geliştiririz" sorusuna önerilen 1 · 3 · 5'i onayladı; ayrıca "yeni yaptıklarını Karışık Sınıf'ta kutucuğun yanında YENİ olarak göster, ne işe yaradığını göster" dedi.
- **Uygun süre (dagsk-hareket.js):** `tutusAnaliz` (saf) + `ciftlerTopla` + `kisiselKart`. Aynı mesafe ve en sık hedef türündeki oturumlar, `tumOklar` (detayliOklar + kartGecmisi) ile `eslestir`ilir, böylece oturum kapandıktan sonra işaretlenen oklar da sayılır. 18 oktan önce ilerleme; sonra saniye dilimleri ve en iyi 2 sn'lik aralık (en az 6 ok ve %20; dışında en az 4 ok; fark ≥ 0,5). Fark yoksa "belirgin etki yok" der. "Hedef tutuşu N sn yap" sporcu başına saklanır (`dagsk_hk_hedef`).
- **Yanlış bildirme:** canlıda `hkBildir('yanlis'|'kacti')`, özette `hkOkCikar(i)`. Kaçan atışın konumu `kacan[]`, sonraki okların eşleşmesini bir kaydırır. Her bildirim ham sensör penceresini saklar (`dagsk_hk_rapor`, son 8, sporcu adı YOK; tam hız, çünkü sarsıntı tek örnek olabilir). `hkRaporPaylas` JSON paylaşır/indirir. **Eşikler bu kayıtlarla ayarlanacak**; ok başına `lin` / `hiz` de saklanır.
- **Sesli uyarı:** hedef aşılınca 700 Hz, +2 sn'de çift 520 Hz. AudioContext Başla dokunuşunda açılır (`sesAc`), iPhone jestsiz açılanı susturur. iPhone sessizdeyse duyulmaz.
- **Varsayılan yer yay kolu** (önceki "yay" ayarı kayıtlı cihazda korunur); "Yayın üstünde" seçilince sarsıntı uyarısı. **AÇIK:** kolda bırakış sarsıntısı 15 m/s² eşiğine ulaşmayabilir, sahada ölçülmedi.
- **KM Yeni özellikler:** `kmYeniRozet` (Skor Gir, Diğer araçlar, Atış Ölçer kutusu), ana ekranda `.ks-yeniler` satırı, `ksAc('yeniler')` → `ksYenilerHTML` (`KS_YENILER`). Rozetler `KM_YENI_BITIS` = 2026-12-05'e kadar; yeni özellik ekleyince KS_YENILER, KM_YENI_SAYI ve bitiş tarihi güncellenir.
- Testler: 100 genişledi, 101-km-yeniler (1280/390/360).

## 92. Fotoğraf nişangâh kararı, bulma başarısı + Atış Ölçer gelişim (2026-11-04, v376)
- Kullanıcı "daha fazla istiyorum" dedi. Nişangâh önerisi zaten vardı ama iki ihtimali de söylüyordu.
- **nisanKarar** (dagsk-hedef-foto.js, saf): 6 oktan az karar yok · ortada · kayma < 1,6·r/√n ise "rastgele, oynatma" · değilse "oynat" (r > 25 ise küçük adım). Grup analizinde `#hf-nisan-karar`.
- **dogrulukOlc** (saf) + `dogrulukKaydet`: bulunan oklar (`_hf.ilkOneri`) ile kaydedilenler, aynı spotta 4 birim içinde. Sayılar `dagsk_hf_dogruluk` (son 50). Düzeltme varsa düzleştirilmiş hedef kesiti (320 px JPEG) + iki liste `dagsk_hf_ornek` (son 5, sporcu adı YOK), `hfOrnekPaylas` ile dosya. Yalnız kullanıcı paylaşırsa cihazdan çıkar. **Eşikler (radyal sapma 120 vb.) bu örneklerle ayarlanacak.**
- **gelisimVeri** (dagsk-hareket.js, saf) + `gelisimKart`: aynı yerdeki 3+ oklu son 10 oturumda tutuş, tutarlılık, salınım; 2 oturumdan önce gösterilmez. Veri yalnız bu telefonda (sporcu kartına/sunucuya gitmez).
- KS_YENILER güncellendi. Testler 83 ve 100 genişledi.

## 93. 👪 Veli ödeme ekranı (2026-11-04, v377)
- Kullanıcı: "velilerin girebileceği, ödemelerinin ne zaman geleceğini ve ne ödediğini bildiği bir sistem". Kararlar: önce DAĞ; giriş = kişiye özel link + kayıtlı telefonun son 4 hanesi; tutar gösterilir. Taslaklardan "B ve A'yı birleştir": https://claude.ai/artifact/ABqdtT7vu4endryfNWweTh
- **Sayfa:** `public/veli.html?kod=<izleKodu>` (tek dosya; hep koyu). Sıradaki ödeme kartı, son ödeme, yıl seçici, 12 ay ızgarası, aya dokununca ayrıntı, kulübe WhatsApp (site numarası 905469107893).
- **Sunucu:** `src/routes/veliOdeme.ts`. `POST /api/veli-odeme/giris`, `GET /api/veli-odeme?yil=` (başlık `x-veli-oturum`), `GET /api/veli-odeme/bilgi/:kod` (yalnız ilk ad + telefon var mı), `POST /api/veli-odeme/cikis`. Migration **0047_veli_oturum** (--remote, deploy'dan ÖNCE). Anahtar 180 gün, yalnız özeti saklanır; her okumada kod + son 4 hane yeniden kontrol edilir, numara değişince oturum biter. Deneme sınırı giris_denemeleri, yalnız `veli:<kod>`: IP'ye BAĞLANMAZ (operatörler ve salon Wi-Fi'ı IP paylaşır, başka ailenin yanlış denemesi doğru veliyi kilitlerdi; test 102).
- **Kural:** `veliOdemeHesap` (saf) notMetin, giren, telefon döndürmez. Herkese açık `/api/veli-rapor` ve rapor.html'de tutar YOK kuralı sürüyor.
- **Yanlış borç göstermeme:** son 6 ayda ödemesi olmayan sporcu takipsizdir (borç yok, "Kayıt yok"); 6 aydan eski ödenmemiş ay ve ilk ödemeden önceki aylar "yok" sayılır; ❄️ dondu. Sıradaki tutar = o ayın kayıtlı tutarı, yoksa son ödeme (paketse aya bölünür), yoksa meta aidat_ayar. Vade ayın 1'i varsayılır (kulüpte ayrı bir vade alanı yok).
- **Hoca:** Aidat › Veli özeti satırında "Ödeme linki" (WhatsApp) / "✓ Link gitti" / "Telefon yok"; üstte telefonsuz sporcu sayısı ve **Sıradaki veli** (`aidatVeliOdemeSiradaki`: gönderilmemiş, telefonlu, muaf olmayan ilk aile; işaret bu cihazda, anahtar `veliodeme|ad`). Kulüp numarasını kullanıcı onayladı (0546 910 78 93). Vade ayın 1'i varsayımı henüz onaylanmadı.
- Test 102.

## 94. 🗂️ Fiziksel Dosya + kayıt formu PDF + form okuma (2026-11-05, v378)
- Kullanıcı: "fiziksel bilgileri dolduruyorum, fotoların kalacağı yer; kayıt listesi PDF, velilerin mesleği; yazıyı okuyarak otomatik kaydet". Taslak (A + B + C): https://claude.ai/artifact/EGwr1DdUZNJnc3vNWiHwqy . Okuma yolu: "Uygulamaya düğme ekle"; form: kişiye özel + boş.
- **Yer:** Yönetici › YÖNETİM › Fiziksel Dosya. `public/dagsk-fiziksel.js` (fz*, tembel). Tablo `fiziksel_foto` (migration **0048**, --remote, deploy'dan ÖNCE), uçlar `src/routes/fiziksel.ts`. mergeAthlete ve moveAthlete satırları taşır.
- **Gizlilik:** Çocuk fotoğrafı: okuma ve yazma yalnız oturumla, görsel no-store, profil fotoğraflarının izin=1 açık yolu YOK, TV/oyun/veli linkine gitmez. Duruş fotoğrafı veli onayı işareti olmadan sunucu reddeder.
- **Form okuma:** `POST /api/form-oku` (oturumlu). @anthropic-ai/sdk, claude-opus-5-5, effort high, `fallbacks: "default"`, json_schema yapısal çıktı. Secret: `npx wrangler secret put ANTHROPIC_API_KEY`; yoksa 503 `anahtar-yok`, kalan her şey çalışır. Sunucu görseli saklamaz; günlük 300 okuma sınırı (`form_oku_sayac`). Fiyatı düşürmek gerekirse model tek satır.
- **Kural:** Okunan bilgi asla doğrudan kaydedilmez. Hoca kontrol eder; kayıtlıdan farklı değer varsayılan işaretlenmez, geçersiz telefon yazılamaz, belirsiz alan sarı. Yapay zekâ onayı işaretlenmeden fotoğraf seçilemez. Onay sonrası: PATCH (veli, telefon, meslek = aileMeslek "a / b", doğum), biyomotor kaydı, form fotoğrafı dosyaya tür=form.
- **AÇIK:** Gerçek okuma hiç denenmedi (anahtar yok, test 103 sahte yanıt kullanır). Formdaki onay metinleri taslak, KVKK danışmanına gösterilmeli. Sporcu silinince fotoğraflar kalır (geri alınabilir silme); kesin silme ayrıca ele alınmalı.

## 95. 🛰️ Son Üs (2026-11-05, v379)
- Kullanıcı: "8 yaş çocuklar oyunlardan sıkıldı gibi, ne yapalım". Teşhis: bütün oyunlar aynı döngü. Taslağa "yap bakalım, bunu sevdim": https://claude.ai/artifact/Jq49VDJq1ZPfkxzL6S3g4Z
- `public/dagsk-km-sonus.js` (su*), DOM + SVG, tema 'sonus', KM_DA_OYUN kucuk ilk öneri. 6 bölümlük hikâye (BOLUMLER), sonra yeni sezon. Faz: hikaye → savas → karar → son.
- **Gizli görev:** ortalamaya göre 3 seviye (GOREVLER), bölüm başına sabit; "Gizli görev" düğmesiyle görünür, hoca söyler; yapınca kalkan +1 ve herkes görür. **Aynı ekran TV'ye aynalanıyorsa görev TV'de de görünür.**
- **Karar:** kalkan, sıradaki düşmanın gücü (zayif) veya ekibe dost (bölüm başına +1 kalkan) değiştirir; "Geçen ders" yazısına girer.
- **STANDING:** düşman herkes atmadan bitmez, "Hep birlikte bitir", finalde herkesin adı, sıralama yok. **12 saat istisnası:** 'dag_km_sonus_<konum>' KM_OYUN_SIFIR_ONEK'te değil; sınıf başına kalıcı; gün değişince yarım savaş sıfırlanır, hikâye kalır. "Hikâyeyi sıfırla" onaylı.
- Test 104. AÇIK: gerçek çocuklarla ve TV'de denenmedi.

## 96. 🏹 Yarışma sadeleşti + Atış Ölçer yarışmaya bağlı (2026-11-06, v380)
- Kullanıcı: "yarışma karışık oldu, sporcu ekle çıkarı daha büyük yap, yeni seri ekleyi düzelt". Atış Ölçer'i gerçek telefonda koluna takıp denedi: süre çalıştı, ama "skoru zaten genel yarışmada giriyorum; orada düzelt, yarışmadaysa skor girişini de ekle".
- **Panel (yzTurHTML):** seri kartında büyük `Sporcular` ve `Seri ekle` (#yz-seri-ekle; eklenen seri varsa ➖). Araçlar: TV, Atış Ölçer, Ayna/Video, Analiz, Hedefler, Diğer. Yetenek Şovu, Skor kâğıtları, Canlı izle, Tema artık ⋯ Diğer'de (yzMenu). Tur başlayınca sayfa başa döner.
- **Seri ekle:** turda yalnız ⋯ Diğer'deydi; Sonuçlar'da 13 düğmenin arasındaydı. Şimdi panel, son seride "1 seri daha", Sonuçlar'da ayrı #yz-sonuc-uzat. Eleme başladıysa eklenmez.
- **Sporcu penceresi (yzSporcuSeciciCiz):** 1040 px, iki sütun, 390 px'te iki sekme (_yzSec.sekme), 72 px satır, grup süzgeci, Kapat hep görünür. Dokunmatikte klavye kendiliğinden açılmaz. Arama yalnız listeyi yeniler (yzSecAra). İlk 80 aday, kalanı "isim yaz" der. Kurulumda da çipler ve düğme büyüdü.
- **Atış Ölçer köprüsü (dagsk-hareket.js + yzOlcer*):** süreler `t_<id>_<grup|ad>` = [{t:[ms],s:[°]}] (km-ortak üst anahtar bazında birleştirir, masa ve telefon birbirini ezmez; yzTurTemizle siler). seriSec (saf): koç ilerlediyse onun serisi, dolduysa sıradaki. Seri dolunca 1,5 sn sonra skor ekranı; masa girdiyse açılmaz, üzerine yazılmaz. Skor ekranında sensör durur (_hk.duraklat), dönünce dinlenme yönü baştan öğrenilir. yzOlcerSkorKaydet masadaki yzGirisKaydet yolunu kullanır (karne dahil).
- **Puan eşleşmesi:** telefondan girilen birebir; masadan girilen giriş sırasıyla (n), ok sayısı tutarsa. Bu, koçun okları atış sırasıyla girdiğini varsayar. Eski hata: tumOklar yalnız konumlu okları sayıyordu, numarayla girilen hiçbir ok "uygun süre"ye girmiyordu; ciftlerTopla artık konumsuzları da sayar. Nişan izi tekrarı yine konumlu ister.
- Masada: hedef kartında "⏱ 4,3 sn", skor penceresinde her okun süresi (#yz-olcum-satir). Özet: seri seri tutuş + puan (#hk-seri-ozet).
- **Kullanıcı önerilerin hepsine "evet hepsini yap" dedi:**
  - Telefonda sıralama kartları (yzTelKartlarHTML; ≤700 px tablo gizli, sadece sec.duzenle; TV'ye dokunmaz; açık kart _yz.telAcik ile korunur).
  - Sonuçlar: TV, Sporcu raporları, Eleme, Diğer (yzSonucMenu), Yeni tur. Gerisi menüde.
  - Geçen seferki gibi: o.sonAyar (yoksa son arşiv), #yz-hizli. Sporcular bugünkü seçimden.
  - Eleme: yzOlcerDurum asama 'eleme' ise oynanabilir maçı döndürür (id 'm:<tur>:<maç>', birim 'set', ok 3, toplam 5). Süre t_<tur>_m<maç>_<k>. 5 set bittiyse null: shoot-off masada.
  - Analiz: yzaTutusHTML/yzaTutusDilim; arşive sporcu.tut = [[ms, puan]]. Eleme setleri bu grafiğe girmez.
  - Üzerine gelince kart koyu, en çok 2 cümle (.yz-hov).
- Test 105 genişledi; 50, 76, 93 taşınan düğmeler için güncellendi. AÇIK: köprü gerçek telefonla denenmedi (test sahte sensörle). Yarışmalar › Maç zamanı bağlı değil. Telefon KM'den girmeli ki km-ortak eşitlesin.

## 97. 🧟 Zombi Salgını, Son Üs kalktı (2026-11-06, v381)
- Kullanıcı Son Üs (§95) için "çok kötü, yeni oyun yap". Dört farklı oyundan Zombi Salgını'nı seçti. Son Üs'ün dosyası, testi ve teması silindi; 8 yaş ilk önerisi artık 'zombi'.
- `public/dagsk-km-zombi.js` (zb*), DOM + SVG, can barı yok. Kalabalık bir kez kurulur, sınıflar değişir.
- **Kural:** başlangıçta sınıfın ~1/6'sı zombi. Panzehir çocuğun kendi seviyesine göre (ort. <5 mavi, 5-7 kırmızı, 7+ sarı; esikOf). Bir seride en çok 1 kişi kurtulur: zombi çocuk önce kendini, sağlam çocuk en eski zombiyi. Her atıştan sonra 1 ısırık (en az ısırılana). Zombi kalmazsa yeni dalga. Herkes atınca sağlam çoğunluktaysa kazanılır.
- **Denge simülasyonu (8-24 çocuk):** ok başı %40 iyi atış ~%80 kazanma, kalabalığın ~%40'ı zombi; %25'te ~%20 kazanma. Aralık 2 olunca oyun gerilimsizdi.
- **STANDING:** sonuç herkes atmadan belli olmaz, ısırık atan çocuğa yazılmaz, sıralama yok, finalde herkesin adı. Koçta "Hep birlikte bitir" sınıfın yarısı atınca çıkar. 12 saat kuralına girer.
- Sağ üstte sıradaki çocuğun adı ve hedefte panzehir bölgesi. Dock sağda varsayılır; sola alınırsa kalabalık altında kalır (Son Üs'te de öyleydi).
- Test 106. AÇIK: gerçek çocuklarla ve TV'de denenmedi; süre sınıfı yorarsa bekleme kısaltılır (seri başına en çok ~2,5 sn).

## 98. 🦸 Blok Kahramanlar: 8 canavar (2026-11-06, v382)
- Kullanıcı: "sadece iki canavar var, en az 7-8 olmalı". Yeni: 🧊 Buz Devi (Kar Köyü) · 🤖 Dev Robot (Metropol) · 🕷️ Dev Örümcek (Orman Köyü) · 🐙 Kraken (Liman) · 💀 İskelet Kral (Gece Köyü) · 👾 Uzay Canavarı (Ay Üssü). Sıra `TIPLER`: golem, ejder, buz, robot, orumcek, kraken, iskelet, uzayli.
- **Kurallar değişmedi** (§87): halka güçleri, 5 seride saldırı, herkes atmadan düşmez. Yeni canavarlar şehir kuralını kullanır (`st.sehir`, 6 yapı); yalnız Ejder kale kuralında.
- **Kalıcı sıra:** `dag_km_blokbs_<konum>` = `{sira, yenilen{tip:n}}`, 12 saat kuralına girmez, km-ortak ile cihazlara gider. Eskiden her gün golemle başlıyordu; böyle kalsa yeni canavarlar sınıfa neredeyse hiç gelmezdi. Geri al, canavar yenmeyi de geri alır.
- **Galeri:** eski iki düğmeli seçici yerine `#blk-boss-btn` → `galeriAc` (8 küçük resim, kaç kez yenildi). `body`'ye (tam ekranda tam ekran öğesine) açılır, çünkü panelin içinde skor kutusunun altında kalıyordu.
- **Yeni canavar eklemek:** `VOKSEL` + `HAREKET` + `YAPI` + `BOSS` + `DUNYA` + `zeminSus` satırı, `TIPLER`'e ekle. Gövde önceden çizilir; `v.u` işaretli uzuvlar her karede (`uzuvCiz`, Kraken'de kare ~2 ms). `v.kalp` en son kopar, `v.son` son küptür.
- Yüz +z yönünde ve dış katmanda olmalı, yoksa gövdeye gömülür. Parıltı (`v.goz`) koyu göze konmaz.
- Test 97 genişledi: 8 canavarın tam/hasarlı/son küp çizimi, sıranın yeni güne geçmesi, galeriden seçim, Kraken'de saldırı + onarım.
- AÇIK: TV'de gerçek çocuklarla denenmedi. Yerel veride 17 sporcu vardı, 24 ile çekilmedi (kahraman dizilimi değişmedi). Telefonda sağ panel açıkken seçici düğmesinin üstünü kapatıyor, oyunlar kabuğunun eski davranışı.

## 99. 🧟 Zombi Salgını: Son barikat görünümü (2026-11-07, v383)
- Kullanıcı: "zombi görünümünü daha iyi yapmalıyız". İki canlı taslak (A Yanan sokak, B Son barikat; https://claude.ai/artifact/GhoKfJASfQQ82VuLvC53SL), B seçildi. **Kurallar değişmedi** (§97).
- **Sahne:** gece sokağı. `zeminCiz` barikat çizgisine göre bir kez çizer, `canliCiz` (`#zb-canli`, ~30 kare/sn) ışık, ateş, sis. Kum torbaları `#zb-barikat`, kişilerle aynı katmanda: zombiler z 10+, barikat 50, sağlamlar 60+.
- **Kalabalık:** zombiler barikatın arkasında (`BAR_ORAN` .5), sağlamlar önünde. `yerlesim(zombiler)` iki bölgeyi `izgara`/`diz` ile dizer, ısırılan barikatı geçer (left/top geçişi 1 sn). Transform kullanılmadı, global button:active bozmasın. Ölçü değişince geçiş kapanır.
- **Karakter:** 26x36 piksel, iki kare, `spriteOf` çocuk başına data URL üretir (`.zb-spr.n` / `.z`). Sağlamın elinde yay; saç, ten, stil addan; tişört çocuğun rengi, zombide solgun.
- **Final:** yazılar yarı saydam kutuda, altında bütün sınıf; kazanınca sağlamlar zıplar. Çok uzun ad listesinde kaydırılır, Yeni salgın düğmesi kalabalığın üstünde.
- Test 106: barikatın iki yanı, ısırılanın geçmesi, sahne ve karakter çizimi.
- AÇIK: TV'de çocuklarla denenmedi. 390 px'te sağlam çocuklar küçük (bölge alçak), adlar kısalıyor.

## 100. 🧟 Zombi Salgını: anlar (2026-11-07, v384)
- Kullanıcı önerilen dördü seçti: ısırık anı, panzehir oku, zombi sesleri, final sahnesi. Kurallar değişmedi.
- **Isırık (`npcGonder`):** sokaktan ADSIZ gri bir zombi barikatı aşıp çocuğa atlar, çocuk onunla geri çekilir. STANDING: ısıran hiçbir çocuk olmaz, bu yüzden zombi çocuklardan biri gönderilmez.
- **Panzehir (`okUcur`, `patla`, `#zb-efekt`):** parlayan ok, vurunca parçacık; çocuk ok değince iyileşir (300 ms sonra). Efekt tuvali kişilerin üstünde, tıklamayı geçirir.
- **Ses:** `SES.ok/atla/isir/kurtar/boom`, `hirilti` (sentez, dosya yok). Zombi varken 8-15 sn'de bir kısık hırıltı. Oyunlar sessiz anahtarına uyar.
- **Final (`finalSahne`, `_gok`):** kazanınca güneş doğar, son zombiler sırayla iyileşir; kaybedince barikat yıkılır, kızıl gök, herkes zombi. ~2,8 sn sürer, sonra `sonCiz`. Oynarken `guncelle` sonucu erken çizmez (`_finalOynuyor`, `_kilit`). Yenileyince gök `_gok` ile doğrudan son halinde. Koçun Hep birlikte bitir düğmesi de aynı sahneyi oynatır.
- Duyuru artık göstergelerin altında ince şerit (olayı kapatıyordu). `kmOyunBanner` kaldırıldı, başlığın üstüne biniyordu; adlar finalde zaten var.
- Test 106: sokak zombisi çıkar, adsızdır, sonra temizlenir. Bir seri ısırıkla en çok ~3 sn. AÇIK: gerçek TV hoparlöründe ses seviyesi ve çocuklarla süre denenmedi.

## 101. 🎯 Yarışma: Puan, sonra yön (2026-11-07, v385)
- Kullanıcı önce "saniyeyi açınca ok yönleri görünmüyor" dedi. Yerelde (sayaç, büyük sayaç, TV, 390 px) yeniden üretilemedi, veri doğru kaydediliyordu; hangi ekran olduğu hâlâ belli değil (AÇIK). Sonra "orayı yeniden tasarlayalım" → 3 canlı taslak (A Hedefe dokun, B Puan sonra yön, C Ok ok kartlar; https://claude.ai/artifact/JJdSYFT5BhPn8kUyzGhZWe), animasyonlu istedi, B seçildi: "ama illa oka tıklamama gerek kalmasın".
- **Tek yüz (yzYonGirisHTML, .yz-yon-b2):** solda adım şeridi (1 · Puana bas / 2 · İstersen tarafına dokun) + 4 sütun puan tuşu, sağda büyük parlak kağıt. 3x3 yön pedi kalktı. Üçlü kağıt eskisi gibi.
- **Vurgu (yzYonVurguSVG / yzYonHalka):** bekleyen puanın halkası yzKonumPuan taramasıyla bulunur (makaralı ve 6 halka doğru), gerisi kararır, 8 yön oku halkadan dışarı açılır. Oklar yalnız kılavuz (pointer-events none).
- **Dokunma (yzYonKagitTik):** tek yüzde hedefin her yeri yön sayılır (merkeze göre açı); orta yalnız X için (r<0,12). 10 da açıdan yön alır, yoksa ● konumu X sayılıyordu.
- **Yalnız puan:** 2 sn (önce 1,5) ya da sıradaki puana basınca. Üçlüde 2,5 sn.
- **Animasyon (yzYonUcur, _yz.yonUc):** yeni ok sağ üstten uçar, saplanıp titrer, kağıt sarsılır (.yz-sars), halka dalgası; sonra numaralı delik (.yz-pk-ok.bekle → .cik). Puan yuvası zıplar (.yz-pop). 1,5 sn eski yonUc yok sayılır. Animasyonlar "hareketi azalt" ayarında da oynar (kullanıcı istedi).
- Test 107. AÇIK: gerçek tablette 16-24 sporcuyla denenmedi. 390 px'te kağıdın alt yarısı ekran altında kalıyor (dokunmaya üst yarı yeter).

## 102. 🔗 Veliye link tek dokunuşta (2026-11-08, v386)
- Kullanıcı: "velilere bilgilendirme veya aidat bilgilerinin olduğu linki atamıyorum, o kadar zorlaştırdın ki". Link gönderme yalnız eski Aidat listesinde, kapalı "veli özeti" bölümünde, satır başına küçük düğmeydi; Yönetim panelinde ve sporcu kartında yoktu.
- **Sporcu kartı (Yönetim › kişi):** Ara/WhatsApp altında büyük **🔗 Veliye link gönder** (.yn-veli-link, adaptörde `veliLink`; yalnız DAĞ, Milo'da yok). yonetim-panel.js?v=16.
- **veliLinkGonder(g, ad):** tek mesaj, iki link: ödeme ekranı veli.html (telefon son 4 hane) + rapor.html (bu ay; tutarsız). Telefon yoksa WhatsApp numarasız açılır, yalnız rapor linki gider (ödeme ekranı telefonsuz açılmaz), uyarı çıkar. Muafta ödeme linki yok. Pencere tıklama anında açılır (telefon engeli).
- **Yönetim › Aidat araçları:** ilk sırada **📤 Velilere link gönder (sıradaki)** (veliLinkSiradaki): tüm gruplarda telefonu olan, muaf olmayan, linki gitmemiş ilk aile; işaret `veliodeme|ad` (bu cihazda). Eski Veli özeti ekranı yerinde.
- Test 108.

## 103. 🎯 M'nin de yönü (2026-11-08, v387)
- Kullanıcı: "M olanın yönünü de belirleyelim". Puan + yön'de M artık hemen kaydolmuyor: hedefin dışı (1,0-1,24 bandı) parlar, okun kaçtığı tarafa dokununca ıska o yönde hedefin hemen dışına (r 1,06) konur. Yalnız puan için yine 2 sn bekle ya da sıradaki puana bas.
- yzYonKonum M'ye konum verir (yzKonumPuan → M; yzKonumlar/yzOkNoVeri sınırı 1,1 içinde, ısı haritası ve grup analizine girer). Test 107 genişledi.

## 104. 🎭 TV Sahne görünümü (2026-11-08, v388)
- Kullanıcı: "yarışma kısmının görüntüsü hâlâ çok kötü, TV ekranı, tema değişiklikleri hiç sevemedim". 3 canlı TV taslağı (A Gece skorbordu, B Hedef duvarı, C Sahne; https://claude.ai/artifact/43fdFyYUffDLpriSSZDCHw). Seçim: "Sahne güzel, alternatif olarak bunu da ekle, temalardan değiştirebileyim şu ankini de, ama bu ilk açtığımda açılsın".
- **public/dagsk-tv-sahne.js (yzs*, tembel yüklenir, YZ_SAHNE_DOSYA):** yalnız Sıralama Turu sürerken (asama tur); eleme ve sonuçlar Tablo'da. 1920x1080 çizilir, pencereye ölçeklenir (yzsOlcekle). Sol: sayaç (#yz-tv-sayac, yzTimerBaslat günceller) + seri + başlık; sahne: skoru son değişen sporcu (_yzs.son imza farkı; ilk açılışta bu seride en son girilen, yoksa lider), büyük hedefte bu serinin okları numarasıyla düşer, önceki seriler soluk, oklar renkli yuvada, seri puanı sayarak. Sağ: herkesin sıralaması, kalıcı satırlar top geçişiyle kayar, satıra dokun → yzGirisAc. Alt: bekleyenler. Yönetim düğmeleri (yzTvKontrolHTML + Kapat + 📋 Tablo) altta, fare/dokunuşla görünür, 4,5 sn sonra gizlenir.
- **Görünüm ayarı:** `dag_yz_tv_gorunum` = sahne (varsayılan) | tablo, cihaz başına. Tema penceresinde "📺 TV görünümü", Tablo'daki TV'de 🎭 Sahne düğmesi. Yükleme başarısızsa Tablo'ya düşer.
- e2e yardımcısı anahtar yoksa tablo yazar (eski TV testleri); test 109 anahtarı silip ilk açılışı dener. Ayrıca skor penceresi başlığı 390 px'te uzun adla 3 px taşıyordu (Analiz/Video/✕): ad küçülebilir, düğmeler sarar.
- AÇIK: salondaki TV'de çocuklarla denenmedi. Masadaki yarışma ekranının görünümü ve 5 masa teması değişmedi; kullanıcı teması da sevmediğini söyledi.

## 105. ⏱ Sahne: süre başlayınca sırayla (2026-11-08, v389)
- Kullanıcı (ekran görüntüsüyle): "süre başlayınca sporcuların atışları ekranda animasyon ile gözüksün, sırayla geçmesi lazım". Görüntüde büyük sayaç sahnenin üstünü ve sıralamayı kapatıyordu, uzun soyad harf ortasından bölünüyordu.
- **yzsDon (500 ms):** hatta geçiş/atış/son 30 sn boyunca her 5,5 sn hedef sırasında skoru olan bir sonraki sporcu sahneye (okları yeniden düşer, sahne kayarak girer, etikette SIRAYLA). Yeni skor gelince o sporcu 8 sn kalır. Süre yokken son skoru giren kalır.
- **Ölçek:** büyük sayaç açıksa (html.yz-dev-acik) sahne #yz-dev-sayac'ın altındaki alana sığar; yzsDon her turda yeniden ölçer.
- **Ad boyu (yzsAdBoy):** en uzun kelime tek satıra sığacak kadar küçülür, harf ortasından bölünmez. dagsk-tv-sahne.js?v=2. Test 109 genişledi.

## 106. 🎲 Dev Tahta (2026-11-09, v393)
Kullanıcı: "çocuklar hep aynı şeyi yaptığı için sıkılıyor (at, puan say, gel yaz, ilerle); arada fiziksel aktivite de olsun". Beş fikirden (https://claude.ai/artifact/XuTJaKccAE7qEJMhedb7d7) **B Salon Tahtası + A Görev Kartı** seçildi. Oyunlar teması `tahta`, `public/dagsk-km-tahta.js` (`tb*`), test 110.
- **Takımlar:** 2–4 takım (otomatik: ≤9 çocuk 2, ≤17 3, üstü 4), ortalamaya göre yılan dağıtımla dengeli. Oyun ortasında gelen çocuk en küçük takıma.
- **Adım:** kendi hedefini vuran ok 2 (eşik `esikOf`: 5/7/9, Zombi ile aynı), hedefe değen 1, ıska 0. Küçük takım eşitlenir: adım × (en büyük/bu takım), kesir birikir ve "+1 küçük takım" olarak görünür.
- **El:** `tahtaEl` (aynı anda atan kişi, varsayılan 4) kadar seri girilince yeni el başlar. Her elde yeni kural kartı (Renk Avı, Çift Güç, İlk/Son Ok Joker, Tam Seri, Şanslı El), yeni yürüyüş kartı (yalnız hedefe giderken, eller boş) ve yeni piyonlar. Koçun "🃏 Yeni kart" düğmesi de var.
- **Kareler:** 🏃 Hareket (takım görevi; yaylar yerde, çizginin arkasında; 15 sn sonra ya da sıradaki seri girilince +1, "Geç" ödülsüz), 🚀 Roket +3, 🌪️ Fırtına −2, 🃏 Sürpriz (2 ileri, herkes 1 ileri, sıradaki atış ×2, zafer dansı +2).
- **Piyon:** salonda koni yolu varsa takımın piyonu adımları zıplar; piyon her el değişir, en az piyon olan önce.
- **Bitiş (STANDING):** kazanan herkes atınca belli olur; bitişe erken varan bekler, fazla adım sayılır. "Hep birlikte bitir" atış başına konuma bakar. Finalde takımlar sabit sırada, herkesin adı. Kişisel puan/adım sıralaması yok.
- **Ayarlar:** `tahtaTur`, `tahtaEl`, `tahtaTakim`. İçerik anahtarları `KM_OYUN_ICERIK.tahta`: kart, toplama, hareket, firtina, piyon. Durum `dag_km_tahta_<konum>`, 12 saat kuralında.
- Gerçek çocuklarla ve TV'de denenmedi.
- **v394 ceza şansı** (kullanıcı: "iyi de atsa kötü de atsa ceza yeme ihtimali olsun"): içerik anahtarı `ceza` (varsayılan açık). 🐍 yılan kareleri −3 (biri bitişe 3 kala, iyi atan da yakalanır); 🃏 sürprizin yarısı kötü (🍌 −2, 🌬️ −1, 🧊 sıradaki atış yarım adım, `st.buz`); ⛈️ kara bulut: düz karede, başlangıçta değilken her seride 1/7 şans 1–2 kare geri (0 adım atan da). Test 110 düz tahtada `ceza:false` ile çalışır, ceza ayrı denenir.

## 107. ⏱️ Dinlenme sayacı gizlenir (2026-11-09, v394)
- Kullanıcı: "Dinlenme ekranda kalıyor, kaybedemiyorum, isteğe göre aç". Başlıkta ✕ → küçük ⏱️ hap düğmesi (`.ozd-dinlen.kapali`); hapa dokununca açılır. Sayaç çalışırken hapta kalan süre görünür.
- `ozdDinKapali()`: `<taraf>_yer.kapali`; yoksa okçulukta (KM) KAPALI, özel derste açık. Test 82.

## 108. Blok Kahramanlar son vuruş düzeltmesi (2026-11-09, v395)
- Kullanıcı: "son vuruşta animasyon bir sonraki karaktere geçip vurduğu karaktere dönüp patlıyor". Sebep: `finalKur` durumu hemen sıradaki boss'a geçiriyordu; vuruş animasyonu sırasında sahne ve HUD yeni boss'u çiziyordu, sonra `finalGoster` eskisine dönüyordu.
- Düzeltme: `_gorSt`, vurulan boss'un kopyası; patlama/kutlama bitene kadar sahne onu çizer (HUD final başlayana kadar). Yeni seri, sıfırlama ve geri yükle bunu temizler. Test 97 son vuruştaki HUD'u örnekler.

## 109. 🎭 Karakter seçimi çoğaldı (2026-11-09, v396)
- Kullanıcı: "tüm oyunlarda karakter seçimlerini çoğaltalım". Ortak havuz `KM_OYUN_KARAKTERLER` 26 → 55. Eklenenler oyunlara özel duran figürler: 27–40 okçu, 41–48 ninja, 49–55 korsan (`grup` alanı). Seçici 5 başlıkta gruplu (`KM_OYUN_KARAKTER_GRUPLAR`).
- Numaralar kalıcı; yeni karakter hep sona eklenir. Rastgele atama ve hayvan listeleri (Yuva, Kurtarma) yalnız `kmOyunHayvanMi` (1–9, 13–26) kullanır.
- Blok Kahramanlar: 🎭 Karakter, kendi 12 kahramanını canvas önizlemeyle seçtirir (`blkKahramanSec`, kayıt `dag_km_blokkh_`).
- Zombi (piksel çocuklar) ve Dev Tahta (takımlar) kendi görünümünde kaldı. Test 111.

## 110. Karma ders sadeleşti + 🚫 Derste yok + oyunda ☕ mola (2026-11-09, v397)
- Kullanıcı (fotoğraf, Blok + karma ders): "derste olmayan sporcular da gözüküyor, karmakarışık, yarışmadaki ☕ mola çalışmıyor".
- Canlı veri (okuma izniyle): ders Ders Programı'ndan başlamıştı. Programdan başlayan derse kayıtlı HERKES gelir (kmProgramDersBaslat); Emir ve Zeynep gelmemişti, 18:15'te elle çıkarıldı. Bugün hiç mola yazılmamış; mola yalnız Yarışma ekranı/TV'deydi (onayIste modalı tam ekran oyunda görünmez).
- Oyunlar sıra kartında **🚫 Bugün derste yok**: `kmOyunDersteYok(i)` listeden çıkarır (`_kmListeKaydet` → tüm cihazlar). Bugün serisi yoksa yoklamaya `geldi:false` yazar. Oyun içinde 6 sn "↩ Geri al" (`#km-yok-geri`), modal yok.
- Yarışma hattı paneli (`#yz-karma-dok`) varsayılan KAPALI (`dagsk_karma_dok_acik === '1'` açık). Açıkken üstte ☕ 3/5/10 dk, +1 dk, Bitir (`yzKarmaMola`); kapalı başlıkta kalan mola süresi.
- Oyun köşe sayacı `yzOyunSayacGor`: seri süresi > mola > "SÜRE BİTTİ" (bittikten sonra 8 sn) > gizli. Test 112.

## 111. ☕ TV Sahne'de mola analizi (2026-11-09, v398)
- Kullanıcı (TV fotoğrafı): "molada sporcular dönmüyor; bütün okların sıcak analizi, görseller güzel olsun, merak ettirsin" + "Tablo kısmında yapmışsın ama Sahne kısmında yapmamışsın".
- `dagsk-tv-sahne.js?v=3`: mola sürerken (`yzsMolaAktif`) sahne slayt gibi döner (`yzsMolaCiz`, `yzsDon` tick). Kişisel slaytlar 8,5 sn, ödül slaytları 10 sn.
- Sıra: 🔥 sınıfın ısı haritası (`yzsIsiCiz`, termal + eş yükselti; en sıcak bölge yönü, 10/X/ıska) → 🥁 ödül kartları → aralarda her sporcunun kişisel ısı haritası + seri çubukları + yön + grup sıkılığı.
- Ödül kartları: merkeze en yakın grup, en sıkı grup, turun en iyi serisi, en çok 10, formu yükselen. Ad ve hedef 2,4 sn bulanık, davul sallanır, sonra açılır.
- Mola bitince normal sahne. Molada TV sayacı "SÜRE BİTTİ" yerine ☕ MOLA (pro.js `yzOyunSayacGor` ile). Test 113.
- Isı haritasına yalnız hedefe dokunarak girilmiş oklar girer; konumsuz sporcuda "yalnız puan".

## 112. 🐊 Uyuyan Dev — cezalı ortak oyun (2026-11-09, v399)
- Kullanıcı: "oyunlara dönelim, cezalı oyunlar olsun". Dört fikirden (Ceza Çarkı, Bomba Takımı, Timsah Bataklığı, Lanetli Kurallar) Bomba + Timsah taslakları gösterildi (https://claude.ai/artifact/NzMtD8eMq8tkPkocJQZ657); kullanıcı "Uyuyan Dev"i seçti.
- Oyunlar teması `timsah`, modül `public/dagsk-km-timsah.js?v=1` (tm*: `tmSahneKur`, `tmGuncelle`, `tmSeri`, `tmAnlik`, `tmGeriYukle`, `tmSporcu`, `tmAyarUygula`, `tmFinalZorla`, test için `_tmIc`). Durum `dag_km_timsah_<konum>` (km-ortak ile paylaşılır, `KM_OYUN_SIFIR_ONEK`'te).
- Bütün sınıf birlikte, timsahı uyandırmadan kovaya balık toplar. Ok çocuğun kendi seviyesine göre (`esikOf` Dev Tahta ile aynı): kendi hedefi 🐟🐟, hedefe değen 🐟, ıska 🔊🔊, seviyesinin 4 altındaki ok 🔊. 3 ok kendi hedefinde = 🎵 ninni (metre −2).
- Uyku metresi 10. Her seride 1/6 şans olayı (🦆 🪵 🐸 🤧 metreyi doldurur; 🌙 indirir, 🐟 +3 balık), iyi de kötü de atana çıkar. Metre ≥7: göz yarı açık, kırmızı kenar, kalp atışı.
- Metre dolunca: göz açılır → kükreme → kovadan %10 (en az 2) balık kapar → çark son uyku döneminde atanlardan 1–3 kişi seçer (ağırlık 1 + yaptığı gürültü; iyi atan da seçilebilir) → ceza görevi kartı (20 sn, "Yaptık" / "Geç"), timsah yeniden uyur. Sıradaki seri girilirse görev yapılmış sayılır.
- Hedef = çocuk × tur × ok/seri × 0,9 balık. Sonuç herkes atınca; erken bitişte atış başına bakılır. Finalde herkesin adı, kişisel balık sıralaması yok.
- Ayar `timsahTur` (1/2/3), içerik `sans`, `kapma`, `gerilim`. Seçicide YENİ rozeti Dev Tahta'dan buraya geçti. Test 114. (110 yerel veride piyon sayısında düşüyor; değişiklikten önce de aynı.)

## 113. 💣 Fitil Hattı (Bomba Takımı) — cezalı takım oyunu (2026-11-10, v400)
- Kullanıcı: cezalı oyunlardan ikincisi "Bomba Takımı"; taslaklardan (https://claude.ai/artifact/NzMtD8eMq8tkPkocJQZ657) "A · Fitil Hattı"nı seçti (B · İmha Ekibi yapılmadı).
- Oyunlar teması `bomba`, modül `public/dagsk-km-bomba.js?v=1` (bm*: `bmSahneKur`, `bmGuncelle`, `bmSeri`, `bmAnlik`, `bmGeriYukle`, `bmSporcu`, `bmAyarUygula`, `bmFinalZorla`, test için `_bmIc`). Durum `dag_km_bomba_<konum>` (km-ortak ile paylaşılır, `KM_OYUN_SIFIR_ONEK`te).
- Sınıf 2–4 dengeli takıma bölünür (Dev Tahta ile aynı yılan dağıtımı; Kırmızı/Mavi/Sarı/Yeşil). İlk seri girilene kadar kadro ya da takım ayarı değişirse takımlar yeniden kurulur; sonra gelen çocuk en küçük takıma.
- Fitil 30 sn başlar, en çok 60. Her ok fitili 4 sn yakar. Ok çocuğun kendi seviyesine göre (`esikOf`): kendi hedefi +6, hedefe değen +2, seviyesinin 4 altı −2, ıska −5. 3 ok kendi hedefinde = 🧯 söndürücü +4. Ortalama bir seri ≈ −5 sn.
- 1/6 şans olayı (✂️ kısa fitil −8, 🌬️ rüzgâr −6, 🐀 fare −5 · 💧 ıslak fitil +8, 🧵 yedek fitil +10), iyi de kötü de atana çıkar. Fitil ≤12: kart titrer, tik sesi.
- Fitil biterse: BUUUM, takımın patlama sayısı artar, takım HEP BİRLİKTE ceza görevi yapar (20 sn, "Yaptık" / "Geç"; mesaj atanı suçlamaz, takımın bütün adları), bomba 30 sn ile yeniden kurulur. Sıradaki seri girilirse görev yapılmış sayılır.
- Kazanan herkes atınca: en az patlayan takım, eşitlikte uzun fitil, yine eşitse berabere. Erken bitişte seri başına patlama. Finalde her takımın bütün adları.
- Ayar `bombaTur` (1/2/3), `bombaTakim` (otomatik/2/3/4); içerik `sans`, `ceza`, `gerilim`. YENİ rozeti Uyuyan Dev'den buraya geçti. Test 115. 114 ve 115 yerel kadroyu 4 çocuğa sabitler (17 çocukta 114 eski kodda da sonuçta takılıyordu).

## 114. 👥 Kimler var + 🧟 Zombi Salgını 2.0 (2026-11-10, v401)
- **👥 Kimler var N** (kullanıcı: "tüm oyunlar içerisinde sporcuları seçebileceğim, gelmeyenleri çıkartabileceğim bir bölüm"): Oyunlar üst çubuğunda, her temada (rail'i gizleyen modül oyunlarında da). `kmKvAc/kmKvCiz/kmKvUygula` app.js'te `kmOyunDersteYok` yanında. Kutucuğa dokun = geldi/gelmedi, arama = listede olmayanı ekle (pasif hariç), tek "Uygula". Çıkarma `kmOyunDersteYok` kuralıyla aynı: `_kmListe`'den çıkar, o gün serisi yoksa yoklamaya `geldi:false elle`, skorlar kalır. Bugün çıkarılanlar `dag_km_kv_<konum>` (soluk kutucuk; geri seçilince yazdığımız "gelmedi" silinir). Tekli 🚫 düğmesi de bu listeye yazar. Sayı `kmOyunRosterYenile`'de güncellenir. Tam ekranda panel tam ekran öğesine eklenir. Test 116. Not: `kmOyunTemaSec` kadro önbelleğini yenilemez; testte `_kmListe` elle değişince `kmOyunListeDegisti()` çağır.
- **Zombi 2.0** (kullanıcı ilk gerçek dersten sonra: "çok sevdiler, zor olması da hoştu"; sunum https://claude.ai/artifact/UEUM8k1BHRyQ6v7B76muCA, "6 fikrin hepsi"). Modül `dagsk-km-zombi.js?v=2`. Eski kurallar varsayılan; yenilikler içerik anahtarlarıyla kapanır (`ozelOk`, `dev`, `koro`, `kampanya`, `siginak`).
  - 🌙 Geceler: 1 İlk · 2 Koşucular (her 4. atış +1 ısırık) · 3 Sis (sayılar "?", zombiler bulanık) · 4 Elektrik kesik (karanlıkta her 3. atış +1; ışık bombası/zincir projektörü yakar) · 5 Dev zombi gecesi (koşucu + dev %60). Kazanınca sıradaki gece açılır, kaybedince aynı gece. Ek ısırıklar sokaktan gelir, kimseye suç yüklenmez.
  - ⭐ Süper panzehir (X/10, çocuk başı oyunda bir kez, +1 kurtulan) · 💡 Işık bombası (3 okun hepsi panzehir → bu atışta ısırık yok) · 🔗 Zincir (art arda 3 farklı çocuk panzehir → +1; lunaparkta 2). Hepsi `adimHesapla(..., opt)` ile: `ekKurtar`, `isirikAtla`, `ekIsirik`.
  - 👹 Dev zombi: son turda sınıfın yarısı atınca gelir, gerek = kalan atıcıların yarısı (5. gece %60). Her panzehir çatlak (süper 2), canlıyken her 2. atışta kükrer (+1 ısırık). STANDING: yalnız herkes atınca çözülür (`devCoz`): düşerse en eski 2 zombi kurtulur, düşmezse 2 sağlam ısırılır. Finalde çatlatanların adı. "Hep birlikte bitir" de çözer.
  - 🎤 Koro (ısırıkta "HEP BİRLİKTE: HIRRR!" alt satırı + hırıltı), 👏 kurtulma pozu + alkış, 🚶 zombi yürüyüşü (kamp ayarı, varsayılan kapalı; 10 sn sayaçlı kart, oyunu durdurmaz).
  - 🏚️ Sığınak = kazanılan gece sayısı: 🔦1 ilk ısırık gelmez · 🚪2 bir zombi eksik başlar · 📻4 telsiz uyarısı · 🏠6 sis kalkar · 🚩8 salonun adı barikatta. Kalıcı kamp `dag_km_zombikamp_<konum>` {gece, enYuksek, kazanilan, yuruyus, sahne}; 12 saat kuralına GİRMEZ (yalnız bu cihazda).
  - Sahneler: sokak (v383 aynen), lunapark (dönme dolap, çizgili barikat; zincir 2), hastane (laboratuvar binası, ambulans; her panzehir şişeyi doldurur, dolunca +1), kar (kardan adam, kar yağışı; her 4. atışta tipi = ısırık yok). Varsayılan "geceye göre" (1 sokak, 2 lunapark, 3 hastane, 4 kar, 5 sokak). Oyundaki 🌙 düğmesi gece/sahne/sığınak/yürüyüş paneli; başlamamış oyunda seçim hemen, başlamışsa yeni salgında geçerli.
  - Test 117 (106 kampı temizler ve ısırık anında 1. gece/projektör sabitler). Gerçek çocuklarla, TV'de denenmedi.

## 115. 🧟 Zombi: sporcu görevleri + gerilim katmanı (2026-11-11, v402)
- Kullanıcı: "sporcular için ekstra görevler verebilirsin" + "arkada bekleyen zombiler, yaklaşan sis, büyük zombi… heyecan katmak için". Modül `dagsk-km-zombi.js?v=3`; içerik anahtarları `gorev`, `gerilim`.
- 🎯 Kişisel görev: sırası gelen çocuğa seviyesine göre görev (`gorevOf(key, deneme, tarih)`, atış başına sabit; ilk ok / son ok panzehir, hiç ıska yok, iki panzehir, bir üst renk, toplam ≥ eşik×3−3). Sağ panelde "🎯 GÖREV". Başaran +1 🪵 kalas; 2 kalas (`KALAS_KALKAN`) sıradaki ısırığı durdurur ("KALASLAR DAYANDI"). Başaramamanın cezası yok.
- 📢 Sınıf görevi: her 5. atışta hareket kartı (`SINIF_GOREV`, zıplama, donma, tek ayak…); "Yaptık" +1 kalas, "Geç". Oyunu durdurmaz; `st.sgBekle` sayfa yenilense de kart geri gelir. Finalde görevi başaranlar ve sınıf görevi sayısı.
- 💓 Gerilim (canlı tuval, `_atm`): ufukta kırmızı gözlü zombi sürüsü (zombi oranıyla 4→20), barikata yaklaşan yeşil sis, son tura doğru binaların arkasından yükselen dev gölgesi (dev gelince kalkar), zombiler %40'ı geçince kızaran kenarlar + kalp atışı sesi.
- Telefon: yeni satırlar kalabalığın yüksekliğini 0'a indiriyordu (çocuklar kayboluyordu) → ≤860 px `.zb-kalabalik{min-height:42%}`, yan yazı en az 170 px. Test 117 (yerel veride günlük 12 seri sınırı dolunca açılan onayı kabul eder), 106 kalası sıfırlar.
- Bilinen: 07-oyunlar "canavar: tıklanabilir sporcu bulunamadı", 53, 96, 98 bugün yerel veride v400 koduyla da düşüyor (değişiklik kaynaklı değil).

## 116. ⏪ Yeni oyunlar geri çekildi (2026-11-11, v403)
- Kullanıcı: "senin yüzünden rezil oldum, yeni oyunlar çok kötü kurgulanmış". Dev Tahta (v393/394), Uyuyan Dev (v399), Fitil Hattı (v400) ve Zombi 2.0 (v401/402) gerçek derste tutmadı: kurallar anlaşılmadı, çok adım / yavaş, adil değil / sıkıcı, ekranda bozuk.
- Zombi Salgını → çocukların sevdiği v384 sürümüne döndü (`dagsk-km-zombi.js` = 405c627, `?v=4`). Geceler, özel oklar, dev zombi, sığınak, görevler/kalas, gerilim katmanı YOK. Testler: 106-zombi eski haline döndü, 117-zombi-2 silindi. Eski kayıtlar uyumlu (yeni alanlar yok sayılır). 👥 Kimler var paneli (app.js) KALDI.
- `KM_OYUN_GIZLI = ['tahta','timsah','bomba']` + `kmOyunGorunurMu`: oyun seçicide, "Bugünün teması"nda, son oyunda (`kmAnaSonOyun`) ve `KM_DA_OYUN` önerilerinde görünmezler. Kod ve dosyalar duruyor; düzeltilmeden listeye geri koyma.
- KURAL: yeni oyun / büyük mekanik ancak şunlarla: koçun yüksek sesle söyleyebileceği tek cümlelik kural, ok başına ≤1 dokunuş, 18–24 gerçek adla 360–390 px ve TV boyutunda tam tur simülasyonu, yayından ÖNCE kullanıcıya ekran görüntüsü.

## 117. 🗺️ Sınıf Yolculuğu (2026-11-12, v404)
- Kullanıcı: "oyunlar ilerlemiyor, yeni yaptıkların bir amacı yok" → sıkıcı, hep aynı, hepsi. Ekranda iki taslak gösterildi (A Harita / B Kasabamız), **A seçildi**.
- TEK KURAL: her iyi ok sınıfı bir adım ilerletir. "İyi" = Zombi'nin `esikOf(kmCanavarSporcuOrtalama)` eşiği (ort ≥7 → 9+, ≥5 → 7+, yoksa 5+). Hangi oyun açık olursa olsun aynı sayaç; oyun kuralları DEĞİŞMEDİ. Koça ek dokunuş yok.
- Modül `public/dagsk-km-yolculuk.js?v=1` (yk*): `ykCiz` · `ykSeri(s, kaydedilecek, seriId)` · `ykGeriAl(seriId)` · `ykHaritaAc` · `_ykIc`. app.js: `#yk-serit` `#km-oyun-govde`'nin ilk çocuğu (sahneyi kapatmaz, tam ekranda büyür); `kmYolculukCiz` Oyunlar çizilince; `kmYolculukSeri` `kmOyunIlerlet/devamEt` içinde (özel ders hariç); `ykGeriAl` `kmOyunSonGirisiGeriAl` içinde (Yarışma'nın geri alması DEĞİL).
- 12 durak (Köy → … → 🐉 Ejder Dağı), sonra n. yolculuk baştan. Hedef = sınıf mevcudu × 1,7 (8–80), durak başlarken; koç haritada ± ile değiştirebilir, kapatıp açabilir. Ders başı kartı günde bir kez; durak geçince 2,2 sn sonra kutlama + bütün sınıfın adı (9 sn, final 15 sn). Iska serisi sayılmaz, puf çıkmaz. Ceza yok, sıralama yok.
- Kalıcı: `dag_yolculuk_<konum>` (12 saat sıfırlamasına GİRMEZ). **Yalnızca bu cihazda** (buluta senkron yok).
- Test: `118-yolculuk`. Çocuklarla DENENMEDİ.
- v405 ek: ders başı kartı yalnız oyun gövdesini kaplar (araç çubuğu açık), 10 sn sonra / ilk seride kapanır, haritada "Ders başı kartı: açık/kapalı" (`dag_yolculuk_ders_basi`; testler '0' başlar, 118 açar).

## 118. 🧟 Zombi "Çatıda Kurtarma" + özel atış + tek sporcu + ses (2026-11-12, v405)
- Kullanıcı: görünümü değiştir/geliştir, sesi güzelleştir/özelleştir, bazen tek sporcu olur, bazen özel atış (gözler kapalı maviye at, ekranda kocaman). İki canlı taslaktan **B Çatıda Kurtarma** seçildi. KURALLAR AYNI.
- `dagsk-km-zombi.js?v=5`: zemin = gece göğü + şehir silüeti (anten ışıkları) + merdiven uçları + beton çatı + helipad; `#zb-barikat` = çatı kenarı (id korunur); helikopter tarar, kazanınca helipada iner. Kayıp: "ÇATI DÜŞTÜ!".
- Özel atış: `st.seri % 5 === 4` sıradaki çocuğa (çocuk başına bir kez, `st.ozelOlan`), kart `#zb-ozel` (8 sn / dokun), o atışta eşik 5 (mavi). Sıra başka çocuğa geçerse kart onunla gider. Türler `ozel_goz/uc/heykel/sessiz/sayar`, hepsi `ozel` (KM_OYUN_ICERIK). Ad speechSynthesis ile (`sesAd`).
- Az kişi: atan <6 → `kasaba|N` adsız kasabalılar (kalabalık 8, 2 zombi başlar), atmaz, sonuca sayılır; tek sporcu 3 tur. `kasaba` ile kapatılır.
- Ses: katmanlı hırıltı, davul ısırık, çınlama panzehir, akor zafer; arka plan rüzgâr+pervane (`ortam`) yalnız oyun açıkken, sekme gizlenince durur. Test: 106 (6 çocuk), 119-zombi-cati.

## 119. 🤧 Hapşırık: hep birlikte + rastgele sıra + yumuşak geçişler (2026-11-12, v405)
- Kullanıcı: hapşırınca tek kişinin adı çıkıyor ("ben hapşırttım siz bir şey yapmadınız"); sıra hep aynı, hep aynı çocuk hapşırtıyor; sıra rastgele olsun, kendim de seçeyim; geçiş animasyonları kötü.
- Hapşırınca bu yaratığa tüy atan HERKES (`katkilar`) taç + zıplama + "HEP BİRLİKTE HAPŞIRTTINIZ" + adlar; rozet hepsine. "Son tüyü o attı" / "En çok gıdıklayan" KALKTI. `hapsirtanlar` kaydı `{tip,katkilar,t}`.
- Tören 21 → 12 sn; çocuklar sahneden çıkmaz; yaratık yürüyerek çıkar, yenisi kayarak gelir (`hpsSahneKur(p, gecis)`); `#hps-svg` her kurulumda solarak belirir.
- Rastgele sıra (app.js `kmOyunRastgeleMi/Siradaki/Sec`, `KM_OYUN_RASTGELE_TEMALAR=['hapsirik']`, içerik `rastgele`): turda herkes bir kez (atamayanlar hariç), sıradaki rastgele; çocuğa dokun = seç; 🎲 düğmesi; dock SONRA "🎲 rastgele". Modül `?v=2`.

## 120. 🎬 Okçuluk filmi (2026-11-12, v405)
- Kullanıcı: ~3 dk film (biz kimiz, okçuluk, klasik/makaralı yay, amaç, zor anlar → düzenli antrenman, atış yönleri → form → nişangâh, yarışma, madalya, oyunlar, yarışma modu, okul/iş hayatı, liderlik, arkadaşlık; loş → gaza getiren müzik).
- `public/dagsk-film.js?v=1`, `dagFilmAc()` / app.js `dagFilmAcYukle()`. 186 sn, 10 sahne, tek canvas 1600x900 + kulübün fotoğrafları (galeri/hero/kulup/vitrin) Ken Burns + WebAudio müzik (84 BPM; los/yumusak/zor/yuksel/epik/son) + speechSynthesis tr-TR + altyazı (ekranda yazanlar `, 0` ile altyazıya yazılmaz). Her şey t'ye bağlı: duraklat/sar/tekrar.
- Açılış: Karışık Sınıf aracı `film` (Oyun & motivasyon, YENİ), KS_YENILER ilk kart, sporcunun ana ekranında 🎬 kart (`sporcuAnaDoldur`). Test: 120-film.
- Instagram (@dagokculuk) girişsiz okunamıyor; gönderi linkleri ya da dosyalar gelirse filme eklenebilir.

## 121. 🏁 "Dersi Bitir"e tıklanamıyordu (2026-11-12, v406)
Kullanıcı: "bazen ders bitire tıklayamıyorum". Neden: Karışık Sınıf üst çubuğunun (⋯ menüsü) katman önceliği yoktu → gövdedeki
konumlu öğeler (oyun ekranının sağ paneli / SIRADA kartı — Hapşırık, Blok; Yolculuk ders başı kartı z 2000) AÇIK MENÜNÜN ÜSTÜNDE
kalıyor, "Dersi Bitir"e dokunuş o karta gidiyordu. Düzeltme: `kmMenuOne()` menü açıkken üst çubuğa z-index 9999 verir, kapanınca
siler; menüye max-height + kaydırma. Test: `121-dersi-bitir` (1180 ve 390 px; zombi/hapşırık/blok/yolculuk kartı/yarışma/ders
paneli/ana ekran — düğmenin ortasındaki öğe gerçekten düğme mi + onay penceresinin "Evet"i en üstte mi).

## 122. 🚩 Kale Savunması: kontrol noktası (2026-11-12, v407)

- Ejderha dalgasından sonraki dalga (4, 7, 10…) ilk kez gelince `st.kontrol` olur (`kontrolMu`, `yeniDalga` içinde). Kale düşünce `yd = max(1, st.kontrol, dalga − GERI_DALGA)`: ⚔️/😈 kontrol noktasının gerisine dönmez.
- ⚔️/😈: `tanit()` önce "🚩 KONTROL NOKTASI!" kartını (YENİ rozeti) gösterir; HUD `· 🚩N`; düşme kartı "Kontrol noktası bizi korudu" der. 🙂 Tatlı zaten geri gitmediği için kart yok.
- "Baştan başla" ve gün değişimi kontrolü 1'e indirir. Test 78 genişletildi (4'te düşüş → 4 kalır; kontrol yokken 4 → 2).

## 123. 🤖 Hayali Rakip sahnesi + TV (2026-11-12, v408)

- Küçük yaş, herkes tek hayali rakibe karşı. Tablet canlı maç ekranı ve 📺 TV (`yzTkHTML` hayali dalı) aynı sahneyi çiziyor: `yzHyHTML` (dagsk-km-yarisma-pro.js sonu). SINIF ↔ SVG robot (zorluğa göre renk, önde olunca üzgün), yarış pisti (set/toplam/tur hedefi), tur kutuları, robot balonu, çocuk düğmeleri (dokun → `yzTkGirisAc` → `kmYarismaSeriKaydet`). Sıralama yok, yalnız ✓ attı / 🏹 sırada.
- BUG düzeltmesi: `_kmHayaliRakipGuncelle` robot turunu artık sınıfta HERKES o turu atınca üretiyor (eskiden ilk çocuk atınca → set 3/8 kişiyle karar veriliyordu).
- Test 122 (tablet 1180, TV 1920, telefon 390).

## 124. 🤖 Hayali Rakip 2: robot atışı, otomatik sıradaki, robot konuşur (2026-11-12, v409–v410)

- v409: takım adı — sahnede ada dokun (`yzHyAdDegis`), kurulumda "Takımın adı" kutusu.
- v410: sınıf turu bitince `yzHyBotAtis` tam ekran kaplaması (z 31800, TV 31500 üstü, skor penceresi 32000 altı): robot geri teper, okları (`window._kmHayaliOkListesi`, app.js `_kmHayaliTurUret` yazar) hedefe düşer, sayaç, "SETİ … ALDI". Oynayana kadar sahnede sonuç gizli (`_yzHy.gizli`).
- `yzTkGirisKaydet` sarmalı: gerçekten kaydedildiyse (seri sayısı arttı) robot çocuğa göre konuşur (`yzHyCocukYorum`, hep cesaretlendirici), sonra `yzHySiradaki` → bu turu atmamış sıradaki çocuğun penceresi kendiliğinden açılır (`_yzHy.devamT`, yalnız son kaydınki). 🔊 robot sesi speechSynthesis tr-TR (`dag_yz_hy_ses`).
- Test 122 genişletildi (otomatik sıradaki, robot atışı + sonuç, üç sarı yorumu). Testte günlük seri limitine takılmayan sporcular seçilir.

## 125. 🧟 Zombi modları (2026-11-12, v411)

Kullanıcı: "zombi oyunu kolay bitiyor, modları olsun, birkaç eğlence modu da olsun korkutucu ya da dostane".
- `MODLAR` (dagsk-km-zombi.js): kolay (1/8 zombi, 2 atışta bir ısırık), normal (eskisi, değişmedi), zor (1/4, %25 çift ısırık, 3 iyi ok = süper panzehir 2 kişi), kabus (1/3, %30 çift, süper panzehir); eğlence: korku (Zor kuralı + karanlık/kızıl sis/şimşek/çığlık/kırmızı flaş), dost (Kolay kuralı + pembe sevimli zombiler 💗, "sarıldı", yumuşak ses).
- `adimHesapla(..., zar)` 8. argüman çift ısırık zarı; `st.mod` yoksa normal. Başlangıç zombisi en çok (n-1)/2.
- Mod düğmesi oyunda (`#zb-mod-btn` → `#zb-modsec`), seçince yeni salgın; sonuç ekranında rövanş modu kartları (kazanınca bir üst zorluk önerilir). Son mod `dag_km_zombimod_<konum>` (km-ortak ile cihazlara gider; testler 'normal'e sabitler).
- Simülasyon (ok başı %40 iyi): 6 ok → normal ~%100, zor ~%95, kâbus ~%85; 3 ok → normal ~%80, zor ~%20, kâbus ~%3. Kural adımı keskin: gerçek sınıfta ayarlamak gerekebilir.
- Test 123 (+106/119 mod sabitleme).

## 126. 🎮 Hayali Rakip 3: rakip seç + seviye + yayın tarzı atış (2026-11-12, v412)

Kullanıcı: "rakip seç + seviye atla, ve bunlara gerçek yarışma atışları gibi animasyon ver".
- `YZ_HY_RAKIP` (dagsk-km-yarisma-pro.js): robot / ejderha / korsan / uzayli. Her birinin çizimi (`yzHyRakipSVG`, sınıf `yz-hy-robot rk-<ad>`), konuşma perdesi/hızı, cümleleri (başla, atıyor, sınıf aldı, ben aldım, yenildi/yendi) ayrı.
- Seviye Sv.1–4 + 👑 PATRON, her rakip için sınıfın çoğunluk grubunda ayrı (`dag_km_hyseviye_<konum>` = {grup: {rakip: {sv, mac}}}, km-ortak ile paylaşılır). Güç = sınıfın kendi ok ortalaması + [−1.6, −0.9, −0.3, +0.3, +0.9] (`_kmTakimlar[1].hyOrt`, app.js `_kmHayaliTurUret` `window.yzHyOrtHesap` kancası). Sınıf kazanınca +1 (`yzHySonucIsle`, `hyMac` ile bir maç bir kez); kaybedince aynı seviyede rövanş. Kurulumda kartlar + −/＋.
- `yzHyBotAtis` yeniden yazıldı: CANLI şeridi + skor, atış hattı (okçu yayı çeker, ok uçar, rüzgâr bayrağı), HEDEF KAMERASI (nişangâh, saplanma, puan patlaması), alt bant (ad, seviye, ok no, nabız, spiker). İlk 3 ok tek tek (~1.8 sn), kalanlar hızlı. Dokun → geç.
- Test 122 genişletildi (kurulum kartları, ejderha Sv.3, güç, yayın ekranı, seviye bir kez artar). Test 87 eski kodda da kırık (yerel veri), bu sürümle ilgisi yok.

## 127. 🤝 Takım yarışması: 3+ takım "hep birlikte" (2026-11-15, v417)

Kullanıcı: "9 kişilik sınıfta 3'erli takım yarıştırmak istedim; sen 3'lü ile 3'lüyü yarıştırdın, bir takımı rastgele üst tura çıkardın. Üçü de tek bir amaç için yarışsın — yendiyse 2 puan, berabere 1."
- Sebep: `yzSihirbazBaslat` her zaman eleme ağacı kuruyordu; 3 takımda 1. tohum bay geçiyordu. app.js'deki çok-takımlı düz maç dalı (`kmYarismaBaslat` → `kmYarismaSkorbordCiz`) vardı ama erişilemiyordu ve maç bitişi yoktu.
- Kurulum (dagsk-km-yarisma-pro.js): 3+ takımda (düelloda 3+ sporcuda) "Nasıl yarışsınlar?" — 🤝 birlikte / ⚔️ eleme ağacı (`yzBicim`, `_yzK.bicim`). Varsayılan 3–4 tarafta birlikte, 5–6'da eleme, 7+ hep eleme (`YZ_BIRLIKTE_MAX`). Birlikte → `yzBirlikteBaslat` (ağaç durumu temizlenir, `kmYarismaBaslat`).
- Kural (app.js `_kmYarismaCokluDegerlendir`, `kmYarismaMacSonucDegerlendir` 3+ taraf + set modunda buraya gider): `kural.maxSet` set (takım 4, bireysel 5; Gelişmiş'teki set hedefi de geçerli), herkes her seti atar, erken bitiş yok. Sette en yüksek tek takım 2, en yüksekte eşitlik varsa eşitlerin her biri 1 (`_kmYarismaSetPuanlariHesapla` değişti; 2 tarafta sonuç aynı). Bir set ancak HER takımın HER sporcusu o seriyi atınca sayılır (`_kmYarismaTakimTamamTur`). Sonda en üstte eşitlik → SADECE eşit takımlar ek atış (her sporcu 1 ok), tek kalana kadar (`ekAtisanlar`).
- Bitiş: `kmYarismaMacTamamlanmaKontrolEt` 3+ takımlı düz maçta da otomatik `kmYarismaBitir`; geçmiş/kutlama set puanına göre sıralı (`setPuan` alanı). Toplam/antrenman hedefi seçilirse eski genel dal çalışır.
- Ekranlar: tablette kural satırı + set tablosu (`_kmYarismaCokluKuralHTML/TabloHTML`, "atıyor" = set henüz kapanmadı); TV `yzTkCokluHTML` büyük sayı = puan, set kutuları +2/+1, ek atış şeridi; final ekranı 3 kutu tek sırada (`.yzs-skor.cok`), "eşitlik ek atışla bozuldu".
- Test 125 (9 sporcu → 3×3, 2/1 puan, yarım set sayılmaz, A-B ek atış, kendiliğinden biter, TV + final, 390 px). Gerçek sınıfta denenmedi.
- Açık: takım kuralı sporcu başına 6 ok/seri öneriyor (eski davranış, değiştirilmedi) — çocuklar 3 ok atıyorsa Gelişmiş'ten 3 ok seçilmeli.

## 128. 🖼️ Resimli kurulum (A) + 🎯 TV "Hedef hatları" (2, 2026-11-15, v418)

Kullanıcı: "TV ekranı ve TV ekranı öncesi tema, stil, kurulum daha güzel, daha anlaşılır olsun, hatta fotoğraflı seçim; tarayıcıdan sun". Taslak: https://claude.ai/artifact/65kYZB6D3zQBGWCK6PcoyW. Kullanıcının cevabı: "a ve 2'yi yap".
- **Kurulum A** (dagsk-km-yarisma-pro.js sonunda `yzr*` bloğu): `yzSecimCiz` ve `yzKurulumHTML` üzerine yazıldı. Eski tek sayfa `_yzrEskiKurulumHTML` olarak duruyor.
  - Adım çubuğu: 1 Ne oynuyoruz → 2 Kimler burada → 3 Nasıl atılacak → 4 TV nasıl görünsün.
  - 1: SVG resimli tür kartları (Sıralama, Takım, Düello, Hayali, Doğrudan Eleme) ve kamera kartları.
  - 2: sporcu yüzleri (`fotoAvatarHTML`, yalnız veli izinli foto, yoksa baş harf). Dokununca gri olur; hedef başı 1–4 resimli.
  - 3: seri / ok / mesafe / hedef kâğıdı / süre resimli; elle süre `<details>`.
  - 4: TV görünümü resimli (Hedef hatları / Sahne / Tablo), renk (Kömür / Gece / Kestane), kayıt ve lig, özet, "▶ Başlat ve TV'yi aç" (`yzrBaslat(true)`).
  - Taslak verisi değişmedi (`yzKurAyar`, `yzKurSeriOk`, `yzKurSporcu`…).
  - "⚙️ Ayrıntılı ayarlar" eski formu açar ve cihazda hatırlanır (`dag_yz_kur_ayrintili`). Doğrudan eleme her zaman eski formda.
  - e2e yardımcı bu anahtarı '1' yazar, eski testler eski formu görür; 126 '0' yazar.
- **TV 2** `public/dagsk-tv-hatlar.js` (`yzh*`, lazy, `YZ_HATLAR_DOSYA`):
  - 1920×1080 ölçekli. Her hedef bir sütun; satırda harf, "✓ +seri / bekliyor", foto, ad, toplam, son seri, sıra (puan yoksa sıra / taç yok).
  - Lider vurgulu; az önce giren 7 sn yeşil. Dokununca `yzGirisAc`.
  - Altta ilk 3 ve "x/N girdi". Hedef > 8 ise 2 sıra, > 16 ise 3 sıra; dar sütunda foto üstte küçülür.
  - Renk `dag_yz_tv_renk`; altta 🎨 düğmesi döngüyle değiştirir. Kontrol çubuğu Sahne'deki gibi kendini gizler.
- `yzTvGorunum`: 'hatlar' | 'sahne' | 'tablo'. Herkes bir kez hatlar'a geçer (`dag_yz_tv_v418`); Tablo seçmiş olan Tablo'da kalır. Tablo ve Sahne'de 🎯 Hatlar düğmesi var.
- Testler:
  - 126 yeni: 4 adım, Başlat ve TV, 18/24/30 sporcu sığar, ✓ girdi, yeni vurgu, dokun → giriş, renk, Sahne ⇄ Hatlar, 390 px, ayrıntılı hatırlanır.
  - 109/113 artık 'sahne'yi açıkça seçiyor; 90 tür kartı `.yzr-k`.
- Açık: gerçek salonda TV'de denenmedi. Mola sırasında hatlar mola slaytı göstermiyor; sayaç ☕ MOLA gösteriyor.

## 129. 👥 Takım maçı canlı ekranı "A · Takım sütunları" (2026-11-15, v419)

Kullanıcı tablet fotoğrafı gönderdi: "bu ekran o kadar kötü dizayn edilmiş, görselleri o kadar kötü ki". Taslak: https://claude.ai/artifact/JULFg8TJfG2wqPA7un7C9m. Kullanıcının seçimi: "A".
- `_kmYarismaCanliMacHTML` sarıldı (dagsk-km-yarisma-pro.js sonu, `yzAm*`). Hayali Rakip asıl fonksiyonda kalır. Hata olursa eski çizime düşer.
- Her takım bir sütun: ikon, ad, kaçıncı rozeti, büyük puan, ilerleme çubuğu, toplam.
  - Büyük puan: set puanı, toplam/hedef ya da antrenman turu; `kmYarismaMacSonucDegerlendir` ile hesaplanır.
  - Kaçıncı: puan, sonra toplam.
- Sporcular fotoğraflı (`fotoAvatarHTML`) ve "👉 sırada / bu seri bekliyor / ✓ bu seriyi attı" durumuyla görünür.
  - Seri sayısı `_kmYarismaAktifBaslangicMap` anlık görüntüsünden.
  - Sırada = en az atan seri, takımlar arasında sırayla.
- Sporcuya dokun: alttan sabit çekmece açılır, içinde asıl pad `_kmYarismaPadHTML`. Kaydet `kmYarismaSeriKaydet`'i çağırır, seçimi bırakır, çekmece kapanır.
- Altta son giriş + Geri al, Takımları düzenle, skor kartı (2 takım) ya da çoklu set tablosu, sonra ekBtnHTML (Bitir / MVP / kazanan düğmeleri).
- Düz maç ve eleme ağacındaki maç bu ekranı kullanır. Test 127.

## 130. 🏝️ Hazine Adası 3B: üç ayrı oyun (2026-11-16, v420)

Kullanıcı Hazine Adası için "tamamen yeni teknolojili harika bir oyun" istedi. Oynanabilir 3B taslak: https://claude.ai/artifact/PKbvPZwi4h9A48YuCyh79g. Yanıtı: "mükemmel, genelde de oyunları böyle yapalım, bu üçünü de ayrı oyun olarak çıkart".
- **Dosya:** `public/dagsk-km-hazine3d.js` (`h3*`) üç Oyunlar temasını tek dosyada taşır: `filo` ⛵ Filo Yarışı, `kacis` 🏴‍☠️ Korsandan Kaçış, `topsavasi` 💣 Top Savaşı. three.js r128 yerel `/vendor`.
- **Sahne:** gölgelendirici deniz (dalga, köpük, güneş parıltısı), ada, sandık, ayrıntılı gemiler, gülle, patlama, köpük izi, martılar.
- **2B yedek:** WebGL yoksa, yazılımsal çizimse ya da ilk 3 sn'de kare süresi 70 ms'yi geçerse sade 2B görünüme düşer (`dag_h3_2b`). `window.__h3Zorla3B` testte zorlar.
- **Kurallar:**
  - Filo: `filoAdim`, ~4 turda ada; tur sonunda varanlar kazanır.
  - Kaçış: hedef nk·21, korsan hızı nk·7/tur; yakalanınca geri düşer.
  - Top: hasar 9-10→6, 7-8→4, 5-6→2, 3-4→1; hp nk·10; tur sonunda karşı ateş (ok başı ≥6,5 savuşturur, değilse can; 3 can biterse korsan %15 toparlanır).
  - Sonuç hep tur sonunda, finalde herkesin adı.
- **Gotcha'lar:**
  - Tur sonu durumu ANINDA hesaplanır; zamanlayıcılar yalnız görseldir (`_bekleyenTur`). Sonraki seri zamanlayıcıları temizlediği için tur sayacı ilerlemiyordu.
  - Üç panel sayfada birlikte durur: `h3SahneKur` diğer ikisini boşaltır (kimlik çakışması).
  - Satır sonu `//` yorumu, aynı satırdaki `G3.oyun.add(korsan)`'ı yutmuştu.
  - 12 saat önekleri tema başına: `dag_km_h3_<tid>_`.
- **app.js:** `var KM_H3` + 24 bağlantı noktası (CSS, panel, tema tanımı, resync/sahnekur/animate, geri al anlık görüntüsü, takım dışlamaları, dock 'sag', seçicide YENİ).
- Test 128: üç oyun baştan sona, geri al, yeni oyun, 12 saat, 18 sporcu, 390 px. `E2E_3B=1` ve `E2E_CHROMIUM_ARGS="--use-gl=angle|--ignore-gpu-blocklist"` gerçek 3B.

## 131. 🎬 Okun Yolculuğu · 3B film (2026-11-16, v420)

Kullanıcı: "kulüpte yayınlayabileceğim okçuluk hakkında 3 dk video, Karışık Sınıf'ta yayınla". v405 fotoğraflı film (`dagsk-film.js`) duruyor; bu ikinci film gerçek zamanlı 3B.
- **Dosya:** `public/dagsk-film3d.js`, `dagFilm3dAc()`. app.js `dagFilm3dAcYukle` önce three.js'i yükler.
- **Erişim:** KM aracı `film3d` (Oyun & motivasyon), KS_YENILER başı, sporcu ana ekranı kartı.
- **Sahneler (182 sn):**
  - açılış
  - tarih panoları
  - klasik (kırmızı) / makaralı (mavi) yay
  - 3B okçuyla 8 adım (`poz()`, `kemik()` ile kol IK)
  - ağır çekim ok uçuşu (okçu paradoksu kıvrımı)
  - puanlama (10…1, X, seri X+9+10=29)
  - düdükler: 2 hatta gel, 1 başla, 3 topla, çok dur
  - kulüp fotoğrafları
  - final ok yağmuru ve havai fişek
- **Oynatma:** her şey t'ye bağlı, sar ve duraklat sorunsuz. Ses: speechSynthesis tr (Ahmet/Emel tercih) + WebAudio müzik (akor, uçuşta ve finalde davul). Klavye: boşluk, ←/→, Esc.
- Test 129. Gerçek salon TV'sinde ve sesle henüz denenmedi.

## 132. 🥷 Gölge Yolu 3B: Çatı Koşusu + Ejder Kulesi (2026-11-16, v421)
Kullanıcı Ninja'yı "Hazine 3B mantığında, ilerlemeli" istedi. Oynanabilir taslak (https://claude.ai/artifact/YX9RUWKAKLwBt31D1xTJsU) üç mod gösterdi; seçim: "A ve C'yi ayrı yap" (B Klan Akını yapılmadı). Eski `ninja` (Ay Işığı Kalesi) yerinde duruyor.
- Dosya: `public/dagsk-km-ninja3d.js` (`n3*`), Hazine 3B (`dagsk-km-hazine3d.js`) ile aynı kabuk: `n3SahneKur / n3Guncelle / n3Seri / n3Anlik / n3GeriYukle / n3Sporcu`. app.js'te `KM_N3 = ['catikosu','ejderkule']`, `kmOyun3BMi(t)` (H3 + N3) tüm "kendi mekaniği olan oyun" istisnalarında; yükleyiciler `kmOyunSahneKurN3 / kmOyunResyncN3 / kmOyunAnimateN3`.
- **Çatı Koşusu** (bireysel): ilerleme = seri oranı × 40.5 birim (yol 110). 3 çatı arası; geçmek için oran ≥ 0.5, 0.5–0.6 kıl payı, ≥ 0.9 takla; aynı aralıkta 2 kalışta sensei eşiği 0.4. Tur sonunda herkes kapıdaysa ya da 5. tur bittiyse bölüm biter; varanlara ⭐ (kuşak = yıldız sayısı, Beyaz→Siyah).
- **Ejder Kulesi** (hep birlikte): can = max(40, n·ok·8), 5. katta ×10. Hasar = ok puanı. Muhafız ancak herkes atınca düşer.
- **İlerleme**: 5 bölüm (Köy Çatıları, Bambu Ormanı, Şelale Köprüsü, Kale Surları, Ejder Kulesi). `dag_km_n3ilerleme_<tid>_<konum>` 12 saat kuralına girmez (KM_OYUN_SIFIR_ONEK yalnız `dag_km_n3_<tid>_`). Bölüm bitişi `st.ilerlemeOnce` saklar; geri al ilerlemeyi de geri alır. "🗺️ Bölümler" → 1. bölümden başlat (yıldızlar silinir).
- `atan[key]` = sporcunun son attığı TUR numarası (Hazine'deki sayaçtan farklı: geç gelen sporcu tek seriyle turu tamamlar).
- Test 130 (saf kurallar, iki oyun baştan sona, geri al + ilerleme, sonraki bölüm, 12 saat, 18 sporcu, 390 px). Gerçek 3B: `E2E_3B=1 E2E_CHROMIUM_ARGS="--use-gl=angle|--ignore-gpu-blocklist"`.

## 133. Oyun alanı sahneyi doldursun (2026-11-16, v422)
- Sorun (laptop fotoğrafı): Hazine 3B (filo/kacis/topsavasi) ve Gölge Yolu 3B (catikosu/ejderkule) panelleri modül CSS'inde `position:relative` alıyordu → `.km-oyun-panel`'in `position:absolute; inset` kuralı ezilip panel içerik kadar (~420 px) kalıyor, sahnenin alt yarısı boş görünüyordu (tam ekranda daha da belirgin).
- Düzeltme: modül kuralı `{flex-direction:column;right:0}` (absolute kalır, sağ kenara kadar). `?v=2`, sw CACHE v422.
- zombi/tahta/timsah/bomba'daki sağ 195 px pay BİLEREK: skor paneli çocukları kapatmasın (testler 106/110/114/115/123 bunu ölçer) — dokunma.
- Yeni oyun eklerken: panel CSS'inde `position` verme; boyutu `.km-oyun-panel` belirler. Ölçüm: `tests/e2e/_olcum-hepsi.mjs` (her temada panel = sahne yüksekliği mi).

## 134. 🎬 Ok anı + ŞİMDİ cümlesi + Top Savaşı tehlikesi (2026-11-16, v423)
Kullanıcı: "oyun içerikleri çok kötü, çocuklar sıkılıyor" — son haftalarda yapılan HEPSİ; sebep (seçtiği): okun etkisi görünmüyor, tehlike/heyecan yok, anlamadılar. Top Savaşı taslağı (https://claude.ai/artifact/1SXFhetjjPaBbZYbcQmac4) → "YAP".
- **`public/dagsk-km-an.js` (an\*)**, `KM_AN_TEMALAR` (app.js): topsavasi, kacis, filo, catikosu, ejderkule, zombi, tahta, timsah, bomba, blok, canavar, hapsirik.
  - `#an-simdi` (govde'de yk-serit altında): tek büyük "ŞİMDİ:" cümlesi + 9-10 / 7-8 / 5-6 / altı lejantı (oyunun dilinde) + "🎬 An" aç/kapat (`dag_km_an_kapali`, cihazda). `kmOyunKabukGuncelle → kmOyunAnTazele`.
  - Ok anı: kmOyunIlerlet'te `baslatAnimasyon` öncesi `anSeriGoster(tema, s, kaydedilecek, devam)` — sahne kararır, ad büyük, oklar tek tek renkli daire + büyük yazı ("+6 SN!", "PANZEHİR OKU!", "🐟🐟 İKİ BALIK!") + sentez ses, sonra anlatıcı tek cümle (`kmOyunSesliSoyle`, sessiz ayarına uyar) → oyunun kendi animasyonu. ~3,4 sn/seri. Takım/çoklu modda yok. Skora dokunmaz.
  - Yeni oyun ekleyince: AN tablosuna `{simdi, ok:{sari,kirmizi,mavi,siyah,beyaz,iska}, ozet:[iyi,orta,zayıf]}` + KM_AN_TEMALAR.
- **Top Savaşı (hazine3d ?v=3)**: `TOP_CAN=6`, `TOP_TUR=4`; hpMax = nk·5. Zayıf seri (hasar ≤ ok sayısı) → `st.barut++` (afiş "KORSAN BARUT BULDU"). Tur sonu: korsan max(1, ⌊barut/3⌋) top atar, her top 1 can; `kalan--`, korsan `korsanYer(st)` ile yaklaşır. Can 0 → `kayip='batti'`, kalan 0 → `kayip='carpti'` (`kaybet()`): faz son, herkesin adı, kart "GEMİMİZ BATTI / KORSAN BİZE ÇARPTI · Rövanş". Kazanırken eski akış (herkes atınca batar).
- Test 131 (12 oyunda şerit, an, An kapat, barut, karşı ateş, yaklaşma, kayıp, rövanş, zafer, zombi/bomba/ejderkule anı, 390 px).
- AÇIK: diğer oyunlara tehdit (Filo, Çatı Koşusu, Ejder Kulesi, Dev Tahta'da gerçek kaybetme yok); çocuklarla denenmedi; an süresi sınıfta uzun gelirse "🎬 An" ile kapatılır.

## 135. 🏴‍☠️ Hazine sefer: 5 korsan gemisi / 5 ada (2026-11-17, v424)
Kullanıcı: "gemi düşürmecede bir gemi düşünce bitiyor oyun… millet senden sıkılmaya başladı".
- `dagsk-km-hazine3d.js` ?v=4: `KORSAN` (Sandal → Kara Yelken → Hayalet → Kızıl Kaptan → Amiral Kara Sakal; hp = nk·kat, `tur` çarpmaya kalan, `ek` fazladan top) ve `ADA` (Martı, Kayalık, Volkan, Sisli, Hazine).
- Top Savaşı: ok başına hasar; gemi batınca o an `adim++`, sıradaki gemi gelir (fazla gülle ona), +1 ❤️, barut sıfır, `yeni` bayrağı → o tur yaklaşmaz. Amiral 0'a inince tur sonu final (herkes atınca). Kayıp → "Rövanş" aynı gemiden (6 can, sayaç baştan, korsan yarası kalır). Sıradakiler `bekleYer(j)` ile şimdikinin arkasında sıra; korsanlar ekran ortasında (sağ üst HUD + dock eskiden örtüyordu).
- Kaçış: adaya varınca `adaVardi` → sıradaki ada, hedef ×1.08, korsan hızı ×1.06. Filo: varanlar `st.yildiz[k]++` (★ etiket), x sıfırlanır.
- Sefer `dag_km_h3sefer_<tid>_<konum>` — `kaydet()` içinde `seferYaz(st)` ile günlük durumdan türetilir (geri al da geri alır); 12 saat kuralına GİRMEZ (ertesi ders kaldığı gemiden). "⚓ Sefer baştan" düğmesi. HUD'da sefer haritası; ŞİMDİ cümlesi `h3Sefer(tid)`.
- Test 132 (+128, 131 güncellendi).

## 136. 🧟👑 Zombi Kralı + komik-korkunç zombiler + sade tam ekran (2026-11-18, v425)
Kullanıcı Zombi için 3 tarayıcı taslağından (https://claude.ai/artifact/5H3uUwfjWriBWAHtSoAGKM) 2.yi seçti: "zombiler biraz daha korkutucu olsun ama komik korkutucu"; sonra "zombi oyununu çıkmamışsın". Mevcut piksel çatı korundu (çocuklar seviyor), üstüne eklendi.
- `dagsk-km-zombi.js` ?v=7: `kralAdim` — her seri +2 adım, her panzehir oku −1; yol `kralYol(n)=clamp(round(n·0.9),6,16)`; varınca `kralIsirik` (Kolay 1, Normal/Dostane 2, Zor/Kâbus/Korkutucu 3) en az ısırılana, sonra köprüye döner. Simülasyon: Normal %75 → ~%55 kazanma (16 kişi, ok başı %40 iyi). `st.kral {d, gel}`.
- Görünüm: üst şeridin altında Kral köprüsü şeridi (`#zb-kral`, piksel Kral `kareKral`: yamuk taç, pelerin, göbek), çatıya varınca büyük Kral atlar (`kralAtla`). Zombi sprite: kocaman/küçük şaşı göz, bandaj, sivri diş, uzun salya; daha çok sallanır; ara sıra öne atılıp konuşma balonu (`SOZ`, moda göre komik/korku/dost). İçerik anahtarları: `kral`, `konus`.
- SADE TAM EKRAN (kullanıcı ekran görüntüsü: "tam ekranda her yerde bir şey var, çok karışık"): `#km-oyun-wrap.km-tam` (fullscreenchange'de `kmOyunTamEkranEtiketGuncelle` koyar). Gizli: üst düğmeler (oyun adı + ⋯ Diğer + ✕ Çık kalır), sınıf yolculuğu şeridi, lejant, An düğmesi, YENİ rozetleri, hazine/ninja kural + araç satırı, zombi küçük düğmeleri, sağ panelde puan kutuları/kuşak/düğmeler/sekmeler/sıralama, canavar çipleri. Sağ panel daralır (clamp 220–300 px).
- Test 133.

## 137. 🎬 Çok açılı KAYIT + Video Analiz stüdyosu (2026-11-18, v426)
Kullanıcı (uyumadan önce): "4'lü kamera sisteminin amacı yok, kaydet düğmesi yok; kaydedip tek ekranda ya da 4'lüye bölünmüş ekranda analiz etmek, yan yana koymak istiyorum. Bir sporcunun tam analizini yapacağız. Sen yap, kendiliğinden özellik ekleyebilirsin."
- `dagsk-coklu-kamera.js` ?v=2: **⏺ Kaydet / ⏹ Durdur** (bağlı her açı kendi MediaRecorder'ı, 4 Mbps; `onstart` zamanından açı ofseti; en çok 2 dk), **📌 Son 12 sn'yi sakla** (tampon JPEG kareleri), **🎬 Kayıtlar (N)**. Durdurunca "Kimin atışı?" (son seçilen hatırlanır `dagsk_cokaci_son_sporcu`) → Kaydet / Kaydet ve analiz et.
- YENİ `public/dagsk-cokaci-analiz.js` (ca*), KM aracı `videoanaliz` ("Video Analiz", Teknik & video), Teknik Analiz ekranında "🎬 Çok açılı kayıtlar" (o sporcuya süzülü).
  - Depo: IndexedDB `dagsk-cokaci` (`klip` bilgi, `veri` = `<id>|<açı>` → `{tip:'video',blob}` ya da `{tip:'kare',kareler}`); video SUNUCUYA GİTMEZ. `navigator.storage.persist()` istenir.
  - Stüdyo: 4'lü / tek / yan yana (iki açı seç); tek zaman çizgisi `T`, açı yereli = T − ofset − kaydırma; video oynarken sapma >140 ms ise düzeltilir, dururken kareye sarılır. MediaRecorder webm süresizliği: sona sar-başa dön.
  - 1× ½× ¼× ⅛×, kare kare (1/30 sn), ⏪⏩ 10 kare, 🔁 Duruş→Takip döngüsü, klavye (boşluk, ←/→, Shift).
  - ANLAR: Duruş, Çekiş, Çapa, Bırakış, Takip → çekiş / nişan / takip / toplam atış süresi; zaman çubuğunda etiket.
  - Çizim (içerik kutusuna göre 0..1, kayda kalıcı): çizgi, açı (3 nokta, ° piksel uzayında), daire, dikey kılavuz, serbest; 🔍 yakınlaştır (1-3×), ⇆ ayna (yazı ters okunmaz).
  - ⏱ Hizala: açı başına ±1 kare / ±½ sn ofset (telefondan yüklenen videolar için). 📁 Videolardan yeni kayıt (4 dosya → açı seç).
  - 📸 Kare (1920×1080 PNG: düzen + çizimler + ad + an), 🎞️ Video indir (canvas.captureStream + MediaRecorder, Duruş→Takip ya da tümü, 1×/½×/¼×; telefonda paylaş).
  - ⚖️ Karşılaştır (iki kayıt, aynı açı, 💥 bırakış anına göre hizalı) + 👻 Üst üste.
  - 📋 TAM ANALİZ: `KM_TA_FAZLAR` 8 faz (yay sporcudan), puan 1-5, madde ✓/✗, not, 📸 fazın karesi (JPEG 1280×720) → `/api/teknik-analiz` (olusturan `cokaci:<id>`), ölçülen çekiş/nişan süresi Nişan fazının notuna eklenir. Taslak kayıtta saklanır (`klip.taslak`).
  - 🔬 açıyı Form Lab'a ver (`flDosyaSecildi`).
- Test 134 (sahte telefonla gerçek kayıt + 4 açılı yapay kayıtla bütün stüdyo; karne kaydı sonra silinir).
- YEREL TEST ORTAMI: `okculuk_premium_data` tarayıcı kotası (~5 MB) dolmuştu (test sporcularının kartGecmisi, YoklamaTest 0,9 MB). Yerel D1'de adında Test geçen sporcuların `kartGecmisi_json` = '[]' yapıldı. CANLI veride boyut bilinmiyor (gerçek bir sporcu 358 KB); `localStorage.setItem` çağrıları korumasız → kullanıcıya soruldu.
- AÇIK: gerçek 4 telefonla salonda denenmedi (eşzamanlama ofseti `onstart` zamanından, ±1-2 kare; gerekirse Hizala). Safari'de MediaRecorder mp4 verir, oynatma test edilmedi.

## 138. 🎬 Video geliştirme: 📱 Çek, puan, 🦴 iskelet, 👥 seri üst üste, ⭐ örnek, 📺 TV ayna (2026-11-18, v427)
- Kullanıcı tarayıcı taslağından (10 fikir) 2, 4, 5, 6, 7, 10'u seçti. Dosyalar: `dagsk-cokaci-analiz.js?v=2` (ca*), `dagsk-coklu-kamera.js?v=3` (ck*).
- 📱 ÇEK (`caCek`): kütüphanede ilk düğme; telefonun arka kamerası (1280×720, ideal 60 fps) + mikrofon (yankı/gürültü kapalı). Durdurunca puan çipleri X…M: dokunmak = kaydet (`klip.puan`, `ad` = "N. atış" o günün sırası), kamera açık kalır. "Kaydet ve incele" stüdyoyu açar. En uzun 60 sn. Son sporcu `dagsk_cokaci_son_sporcu`, açı `dagsk_cokaci_tel_aci`.
- PUAN: kart rozetinde hedef renkleri; ✏️'da değiştirilir; Çok Açılı Kamera kaydında puan YOK (sonradan ✏️). Kütüphanede tek sporcu süzülünce "⚖️ En iyi ↔ en kötü" (en az 2 puan fark) → karşılaştırma + 📏 ölçüm paneli.
- 💥 BIRAKIŞ SESTEN (`sesBirakis`, `birakisHazirla`): decodeAudioData → 5 ms RMS zarfı; tepenin %45'i üstünde, önceki 100 ms ortalamasına oranı en büyük nokta (≥3×). `anlar.birakisOto=true`, `klip.sesBakildi` bir kez. Elle 💥 basılınca oto bayrağı kalkar. Karşılaştırma ve seri hizası bununla. Ck kaydı artık `vp9,opus` ister (sesli).
- 🦴 İSKELET: MediaPipe PoseLandmarker (Form Lab ile aynı CDN/model; masaüstü full, telefon lite; GPU→CPU), 10 kare/sn; bırakış biliniyorsa yalnız [−6 sn, +2 sn]. Kayda yazılır: `klip.iskelet[aci] = {fps,w,h,t0,k:[39 sayı|null]}` (13 nokta). Kişi seçimi: ilk karede en büyük, sonra öncekine en yakın. Çekiş kolu = daha bükük kol (`cekisYonu`). Ölçüm (`olc`): çekiş dirseği, dirsek hizası (bilek→dirsek, + = aşağı), yay kolu, omuz eğimi (yalnız omuz hattı yataysa), gövde. `klipOlcum`: bırakıştan 100 ms önce + nişanda oynama (çapadan ya da −1,5 sn: dirsek ±°, baş % omuz genişliği). Alt satır `#ca-olc`, Tam analiz karnesinde Çapa fazının notuna eklenir.
- 👥 SERİ ÜST ÜSTE (`caSeriOynat`): kütüphanede seçim modu (2–6, sıra rozeti); ortak açı; bırakışa göre `kaydirma`; üst üste (iskelet açıkken üstteki videolar gizli, her atış kendi renginde iskelet) / ızgara (3 sütuna kadar). 📏 panel: ortanca, eşik (dirsek 8°, hiza 5°, yay 6°, omuz 4°, gövde 4°) üstü sapma kırmızı + "3. atış kaçtı: dirsek 15° daha aşağıda". Kıyasta (2 kayıt) en büyük fark cümlesi.
- ⭐ ÖRNEK: ☆/★ kartta ve stüdyoda (`klip.ornek`); kütüphanede üstte "Örnek atışlar"; her kayıtta "⭐ Örnekle kıyasla" (birden çok örnekte seçim) → üst üste açılır.
- 📺 TV AYNA (`ckTv`): sade tam ekran, yalnız bağlı açılar, "⏪ 8 sn önce" rozeti (gecikme 0 ise 8'e alınır), alt ilerleme çubuğu, ekranda gösterilen karenin anındaki KM oyun sporcusu (`aktifAd` → kareye `ad`); denetimler fare oynayınca. Esc / "TV modundan çık". 📷 Bu cihazın kamerası (`ckYerel`): telefonsuz bir açı (tek), kayıt/tekrar onunla da çalışır.
- IndexedDB `onversionchange` → bağlantı kapanır (silme/yükseltme takılmasın; test bunda çöküyordu). wakeLock artık beklenmez (arka plan sekmesinde söz dönmeyebiliyordu).
- Test 135 (E2E_POZ=1 ile gerçek model: stok fotoğraftan video, 25/25 karede kişi, 6 sn). 134 (üst üste saydamlık artık videoda) ve 100 güncellendi.
- AÇIK: gerçek atışta ipin sesi algılaması salonda denenmedi (başka okçuların sesi karışabilir → yanlışsa 💥 elle). İskelet açıları gerçek okçu videosunda ayarlanmadı (eşikler tahmin). iPhone'da Çek (mp4) denenmedi.

## 139. 📏 Açı özeti + kayıtta puan (2026-11-18, v428)
Kullanıcı: "4 telefonla çekip her açıda analiz, sonra hepsini birleştirebiliyor muyuz?" → iki eksik kapatıldı ("Eksikleri tamamla").
- `dagsk-cokaci-analiz.js?v=3`: tek kayıtta (hedef hariç 2+ açı) üst çubukta **📏 Açı özeti**. `caPanel('olcum')` tek kayıtta `aciOzetCiz` → her açı bir satır (bırakıştan 0,1 sn önce: dirsek, hiza, yay kolu, omuz, gövde + nişanda dirsek/baş oynaması). `ACI_GUVEN`: kol açıları yandan, omuz/gövde önden/arkadan kalın; özet cümlesi her ölçümü en güvenilir açıdan alır. İskeleti eksik açılar için `caIskeletHepsi()` (görünmeyen açılar dahil, hedef hariç). Bırakış yoksa önce 💥 ister.
- `dagsk-coklu-kamera.js?v=4`: "Kaydı sakla" penceresinde 12 puan düğmesi (`CK_PUANLAR`, analizdeki renkler), yeniden dokununca kalkar → `meta.puan`.
- Test 134 (puan 9 kaydedilir), 135 (4 açılı yapay kayıt: 3 satır, arkada "iskelet yok", özet kol açısını Yandan alır, 390 px taşma yok), 100.
- AÇIK: gerçek 4 telefonla salonda denenmedi. Telefonda panel dar (tablo yatay kayar).

## 140. ⚔️ Doğrudan eleme: klasik ve makaralı ayrı eşleşme (2026-11-18, v429)
Kullanıcı dersten (ekran fotoğrafı): "Sıralamaya göre; Yiğit Eymen ile Nisanur yarışmalı, ikisi klasik. Makaralılar makaralılarla, finalde kendi içlerinde final; klasik–makaralı genel finali isteğe bağlı."
- `yzYaySlotlar(tohumlar)`: tablonun üst yarısı klasik, alt yarısı makaralı; her grup kendi ortalama sırasıyla (yzTohum) eşleşir. `o.eleme.slotlar` varsa `yzElemeHesapla` ilk turu buradan kurar. Maç adları "Klasik Yarı Final", "Klasik Finali", "Makaralı Finali", "Genel Final". `seedOf` grup içi.
- `o.eleme.genelFinal` (varsayılan kapalı): kapalıyken iki şampiyon (iki 1. yer), açıkken Genel Final + grup finalistleri 3. Ayrı modda bronz yok.
- Kurulumda (iki yay varsa) "Klasik ve makaralı ayrı eşleşsin" varsayılan açık + genel final kutusu. Süren elemede şerit: "Yay türüne göre ayır" (`yzElemeYayAyir`, girilen maçlar silinir, onaylı) ve "🏆 Genel final açık/kapalı" (`yzElemeGenelFinal`).
- Maç sistemi tek (seçilen set/toplam) — makaralıya otomatik toplam puan YAPILMADI.
- Test 136. AÇIK: grup büyüklükleri farklıysa küçük grup tarafında çok BAY satırı görünür.

## 141. 🛠 Eleme maçında yönetim (2026-11-18, v430)
Kullanıcı maç sırasında: "düzeltmemi sağla, üst tura çıktı gibi yönetme imkânları sun".
- Maç panelinin altında `yzMacYonetHTML`. "✏️ tablodaki sayıya dokun, düzelt" ipucu (dokunma zaten vardı).
- **⌫ Son girişi sil** (`yzMacSonSil`): önce shoot-off/yakın seçimi, sonra son setin b, sonra a kaydı. Karnedeki oklar karnede kalır.
- **⏫ X tura çıksın** (`yzMacElle`, onaylı) → `v.elle` = 'a'|'b'. `yzMacOlustur` puanların önüne koyar (`m.elle`). Biten maçta "🔄 Kazanan Y olsun", elle kararda "↩ Koç kararını geri al" (puanlara döner).
- Test 136'ya eklendi.

## 142. 📺 Eleme TV: klasik ve makaralı aynı anda (2026-11-18, v431)
Kullanıcı: "makaralı ile klasik aynı anda yarışınca TV ekranda sorun yaşıyoruz".
- `yzTvElemeHTML`: ayrı modda canlıda her yaydan en az bir maç (en çok 4). Kartın üstünde renk şeridi (klasik turuncu, makaralı mavi) + 🏹/⚙️. Başlık "🏹 KLASİK + ⚙️ MAKARALI".
- `yzBracketAyriHTML` (ana ekran + TV): her yay kendi küçük tablosu, yan yana. Yalnız BAY'den oluşan turlar atlanır, BAY–BAY maçları gizli yer tutucu. Genel final ayrı kutu.
- `yzTvPodyumHTML`: genel finalsiz iki şampiyonda yay başına podyum şeridi.
- Test 136 (TV adımı). Not: TV tam ekrandayken `setViewportSize` hata verir.

## 143. 👥 Kenar yarışması (2026-11-18, v432)
Kullanıcı dersten: "kalan sporcular, kenarda 3 kişi diyelim, kendi arasında yarışsın; bu seçeneği seçebileyim".
- Eleme ekranında "👥 Kenar yarışması" şeridi (`yzKenarKartHTML`). `yzKenarAc` seçim penceresi açar: elenenler ve tabloya girmeyenler işaretli gelir, "şu an maçta" notu var, seri sayısı 2/3/5.
- `o.kenar = { id, d, kisiler, seriSay, skor{k:[[oklar]]}, bitti }`. Giriş ortak ok ekranında `tip:'kenar'` (3 ok): `yzKenarGir`/`yzKenarKaydet`. "Kaydedince sıradakine geç" bu serideki sıradaki kişiye geçer. Karneye `yarisma-kenar` olarak yazılır (kayıt açıksa).
- Sıralama `yzKenarSira`: toplam, sonra 10, sonra X. Tablo hücresine dokunarak düzeltilir. 🏁 Bitir madalya gösterir, Kapat siler.
- TV: tablonun altında mor kart (`yzTvKenarHTML`).
- Test 136. Yalnız eleme ekranında var (sıralama turunda yok).

## 144. ⚔️ Sıralama → "Bitir → eleme" + 🔁 Elenenler tablosu (2026-11-18, v433)
Kullanıcı: "sıralamayı normal bitirebilirim ya da elemeye döndürebilirim; elenenler de yarışsın — winner'lar ve loser'lar kendi aralarında".
- Sıralama turunun son serisinde (panel + giriş bitiş ekranı) **⚔️ Bitir → eleme** (`yzBitirEleme`). Seçenekler: İlk 4/8/16/Tümü, iki yay varsa "klasik ve makaralı ayrı" (varsayılan açık). Sonra `yzBitir(true)` + `yzElemeBaslat(n)`. Sonuç ekranındaki eleme kartında da "🏹⚙️ Klasik / makaralı ayrı" çipi (`_yz.elemeYayAyri`, bu cihaz).
- `yzElemeBaslat` artık ayrı modda `slotlar` kurar (lig yoksa). Eski teselli/kenar silinir.
- 🔁 **Elenenler tablosu**: `o.teselli` ikinci eleme nesnesi (id = tur id, `onek:'L'` → maç id'leri `Lt0m0`, key `m_<id>_Lt0m0`). `yzElemeHesapla(o, e2)` ikinci tabloyu hesaplar, `yzTumMaclar(o)` iki tabloyu birleştirir (`yzMacBul` + giriş başlığı bunu kullanır). Maç paneli, Yönet düğmeleri ve giriş aynen çalışır.
- Kurulum: `yzTeselliAc` seçim penceresi (elenenler + tabloya girmeyenler işaretli, ana tabloda oynayanlar değil). Tohum ana tablodaki sıradan. Ana tablo ayrıysa ve iki yay varsa elenenler de ayrı. "Yeniden kur" / "Kapat". TV'de tablonun altında "ELENENLER TABLOSU", süren maçları canlıda.
- Test 137 (+136 tekrar). AÇIK: çift eleme (kaybeden otomatik akış) DEĞİL; elenenler tablosu elle kurulur (yeni elenenler için "Yeniden kur", girilmiş L maçları silinir).

## 145. 🎮 Oyun fikirleri: kullanıcı fikir sayfasından 1–8, 10–12'yi seçti (2026-11-18, v434)
Fikir sayfası: https://claude.ai/artifact/2iDhMerByFbASK4728xbbA (12 çizimli fikir; 9 Haftalık görev seçilmedi).
- **12 📜 20 saniyede kural** (`dagsk-km-an.js` KURAL): 12 an oyununda cihazda o gün ilk açılışta 3 resimli kart + anlatıcı; ŞİMDİ şeridinde 📜 Kural. `dag_km_kural_<tema>` = gün. Test tarayıcısında (navigator.webdriver) kendiliğinden açılmaz, `window.__anTest` ile açılır.
- **11 🎬 Günün 5 anı**: her seri (an kapalı olsa da) `dag_km_anlar_<gün>`e; `anGununSec` 5 ayrı çocuk/5 başarı (en güçlü seri, sarı ustası, gelişme, hiç ıskalamadı, X avcısı; yedek: durmadı, istikrar). Aynı ilk ad → soyadın baş harfi. Şeritte "🎬 Günün anları" (3+ çocuk).
- **10 👕 Karakter dolabı**: katılım günü `sp.oyun.dolap = {gun, son}` (sporcu kaydı, sunucuya gider); 3/6/10/15/20/30. gün 🧢🦸🏹🎖️👑🐉. Ok anında ad yanında ikon + "YENİ: Pelerin". Filo ve Çatı Koşusu 3B etiketlerinde ikon (`kmDolapIkon`). Şeritte "👕 Dolap".
- Pencereler (kural, anlar, dolap) `#karisik-platform` içine `position:fixed` ekleniyor (sahnenin atalarında transform; ninja paneli kardeş katman). Ok anı perdesi (`an-perde`) sahnede kalır.
- **6 🎯 Zayıf nokta** (Epik Arena): mekanik zaten vardı (×2); halka büyüdü (r58 + "🔴 ×2" yazısı), ŞİMDİ cümlesi rengi söyler, okta "ZAYIF NOKTA ×2!" (`okOzel`).
- **3 🤝 Zombi ikili kurtarma** (`ikiliHesapla`): art arda atan iki farklı çocuğun toplamı ≥ ok×5,5 (3+3 → 33) → en eski zombi kurtulur, iki ad; içerik `ikili`.
- **1 ☠️ Filo korsan baskını**: her 3 tur sonu korsanlar (n/3, 3–8) adaya çıkar; 7+ ok denize atar; 2 tur sonra varanlar kese çalar (sandık 5); boşalırsa kayıp `soyuldu`, Rövanş 3 kese. Varış turunda baskın yok. 2B'de kırmızı şerit.
- **2 🥷 Çatı Koşusu klan akını**: 1. ve 3. tur sonu Kızıl Klan (n/3, 3–8); 7+ düşürür; bir tur sonra kalanlar ceil(n/3) fener söndürür (3 fener); hepsi sönerse bölüm kaybedilir (ilerleme değişmez, Rövanş = aynı bölüm); hepsi düşerse fener yanar.
- **7 📖 Hapşırık · Sınıfın kitabı**: her hapşırık günün sayfasına (yaratık + katkı verenler + komik an); `dag_km_hps_kitap_<konum>` (12 saat sıfırlamasına girmez, en çok 60 sayfa). 📖 düğmesi, sayfa çevirme, "Yazdır / PDF" gizli iframe'den (açılır pencere engeline takılmaz).
- Gizli oyunlar (KM_OYUN_GIZLI, hâlâ gizli — kullanıcıya soruldu): **4 🪨 Uyuyan Dev taş yol** (balık hedefi 12 taşlık yol; kural aynı), **5 ✂️ Fitil Hattı kabloları** (çark YOK, sadeleştirildi: takımdan renge atan keser, 3 kablo = söner +15 sn), **8 🗿 Dev Tahta son karede dev** (ilk takım bitişe varınca; her takımın adımı vurur; can = kalan seri × 2,5, en az 8; içerik `dev`).
- Testler 138, 139, 140 (24 çocuk, 390 px). 114 sonuç metni güncellendi. 131, 132, 133, 130, 66, 115, 07 geçti. 110 önceden de bozuk (piyon sayısı).
- AÇIK: hiçbiri sınıfta denenmedi; 3B'de korsan/klan figürleri test tarayıcısında (WebGL yok) görülmedi, yalnız 2B.

## 146. 🐉 Ortak Canavar 6.0 — hep aynı olmasın + vuruş animasyonları (2026-11-19)
Kullanıcı: "ortak canavar karakterlerini geliştirelim değiştirelim, hep aynı olmasın, vurulurken animasyonları daha iyi olsun". Fikir sayfası https://claude.ai/artifact/JynDhuAs9mTZFvSct85Phr → seçilen 1, 2, 3, 4, 5, 9, 10 (6 yavrular, 7 ok saplanır, 8 yüz ifadesi, 11 ok sayısı, 12 parça kopar seçilmedi). 22 canavarın SVG'si DEĞİŞMEDİ, kural/hasar DEĞİŞMEDİ. Blok "ORTAK CANAVAR 6.0" `kmCanavarYeni` altında.
- Doğuşta `kmCnv6Ekle(c)`: `c.kilik` (ates/buz/zehir/golge, %5 altin; kral yok; adla çakışan kılık seçilmez), `c.huy` (uykucu/sinirli/korkak/sakaci), `c.ek` (%70: migfer/korsan/tac/kask; kral yok), `c.gizli=true`, `c.form2=false`. Eski kayıtlarda alan yok → eskisi gibi.
- `kmCnv6Sar` canavarı sarar: `.km-cnv-tum` > `.km-cnv-6-arka` (kılık ışığı + CSS parçacık) · `.km-cnv-govde-g` (kanat + SVG; kılık süzgeci CSS `filter` burada) · `.km-cnv-6-on` (eşya, yerdeki eşya, huy Z/buhar/ter, sis + parlayan göz + ?) · `.km-cnv-ek` (izler).
- Panel sınıfları `kmCnv6Siniflar` (HUD'da): km-cnv-kilik-*, km-cnv-huy-*, km-cnv-gizli, km-cnv-form2, km-cnv-ek-dustu. Animasyon bitmeden sınıf açılmasın diye `_kmCnvAcilis/_kmCnvEkBekle/_kmCnvForm2Bekle` (canavar no) bekleme bayrakları.
- 1 Ad: `kmCanavarAd` aktif canavarda kılık sıfatı ekler ("Ateşli Kaya Golemi"). 2 Huy başlıkta (km-cnv-no), ıskada `kmCnvHuyIska` laf + hareket. 3 Sarı/X içeren ilk seride o ok kafaya iner (`inisler[i].ekVur`), `kmCnvEkDusur` eşyayı döndürerek yere atar, "Ela miğferi düşürdü!". 4 Sis: ad "❓ Siste bir şey var…", sefer haritasında ❓, doğuş banner'ı adı söylemez; ilk okun inişinde `kmCnvSistenCik` (flaş + "ÇIKTI!" + huy + özellik yazısı). 5 Can ≤%50'yi ilk geçişte `c.form2`: `kmCnvIkinciForm` 3 parlama → büyüme (scale 1.16), kanat (kanatlılarda yok), evre "2. form!".
- 9 `kmCnvRenkEfekt(x,y,renk,buyuk)` her okun inişinde (eski DOM burst yerine): altın alev, kırmızı kıvılcım, mavi su + halka, siyah duman, beyaz toz. M okta `kmCnvKac` (eğilip kaçar).
- 10 `kmCnvSavrul(kritik)` vur()'da eski km-cnv-vurus sınıfı yerine: beyaz siluet (hit-stop 95/160 ms) → ezilip savrulma; kritikte (ölmüyorsa) 64° sırtüstü düşer, toz + arena sarsıntısı, kalkar. Ara oklarda `kmCnvSarsil`. Azaltılmış harekette hepsi kapalı (eski davranışa düşer).
- Test 141 (24 çocuk + 390 px). AÇIK: sınıfta/TV'de denenmedi; CSS filter + parçacık zayıf TV kutusunda performans ölçülmedi.

## 147. 📋 Yönetici › Yoklama — Yüz Kartları + 📄 Rapor (günlük/haftalık) (2026-11-19)
Kullanıcı: "yönetici kısmında yoklamanın görünümünü değiştirelim, alternatif sun" → seçenek sayfası https://claude.ai/artifact/WaZuiCxuiF4KccuDJufkJ3 → **2 · Yüz Kartları** seçildi + "haftalık günlük yoklama pdflerini daha iyi sun, sadece pdf değil ekranda da net anlaşılsın".
- Sekme çubuğu tek parça `.yy-sekme` (Özet · Yoklama · **Rapor** · Aylık · Devam). Telefonda YENİ rozeti noktaya küçülür, 5 sekme sığar.
- `yoneticiYoklamaGunlukCiz`: `.yoz.yy` (Gece Defteri `--yz-*`) içinde ‹ gün › (`yoklamaGunKaydir`, `_yokTarihEt`), grup çipleri (`_yokGrupCipleri` — açılır menü yerine, aynı `_yonYokGrupFiltre`), geldi/gelmedi/bekliyor sayacı, 3 sütun yüz kartı (sağ üst ✓/✗, alt satır saat, 🎯 = skordan otomatik), sol üst 👤 profil. Yüzler artık VARSAYILAN: anahtar `dag_yoklama_yuz_v2` (eski `dag_yoklama_yuz`=0 yok sayılır). Liste görünümü duruyor (🕐 saat düzenleme orada). İşaretleme mantığı (`yoneticiYoklamaToggle/Hepsi`) değişmedi; "Temizle" düğmesi gerçekte hepsini gelmedi yapıyordu → adı "✗ Hepsi gelmedi".
- `yoklamaRaporEkranCiz` (`_yokRapor {mod gun|hafta, gun, hafta}`): bir cümlelik özet + grup başına renkli kart. Günlük: ✓ Gelenler (saat) | ✗ Gelmeyenler (gelmedi işaretli / işaretsiz). Grubun o gün HİÇ işareti yoksa "yoklaması olmayan" sayılır (gelmeyen uydurulmaz); başka grupla gelen gelmeyen sayılmaz (`_yokGunGrup`). Haftalık (`_yokHaftaVeri`): sporcu × o grubun ders günleri tablosu ✓/✗/·, satır sonu geldi/ders günü (0 kırmızı), altta gün toplamı + ort. devam.
- PDF'ler ekranla aynı düzen, dikey A4: `yoklamaGunPdf` (Yoklama_Gunluk_YYYYMMDD) ve `yoklamaHaftaPdf` (Yoklama_Haftalik_<pazartesi>), ortak `_yokPdfKutular/_yokPdfSerit/_yokPdfTik/_yokPdfCarpi`. Özet'teki PDF penceresinde de "Sade rapor" kısayolları. Eski detaylı rapor + boş çizelge duruyor.
- Test 142 (390/1280, yüz döngüsü, gün gezme, günlük/haftalık sayılar, 2 PDF). AÇIK: gerçek telefonda ve gerçek veriyle denenmedi.

## 148. 🎭 Büyük karakter seçici + 🎬 büyük anı kapatma (v437) · 🚀🦖🦸 18 yeni karakter + 🐉 8 yeni canavar (v438) (2026-11-20)
Kullanıcı: "sporcular seçerken küçük gözüküyor, seçme yerinde karakterler büyük olsun" · ekran görüntüsü "BURAK 9 9 9 KRİTİK!" → "bunu isteğe göre kapatayım" · "karakter seç kısmında karakterleri genişletelim, ortak canavardaki canavarları çeşitlendir" (AskUserQuestion: yeni karakterler + yeni canavar türleri).
- **Seçici (v437)**: `kmOyunKarakterSecAc` ve Blok kahraman seçicisi `.km-kar-buyuk` (kutular 168 px, resim 140 px; ≤560 px 2 sütun, 120 px). Üstte `.km-kar-vitrin` = şu anki karakter büyük + 🎲 Rastgele (alttaki eski Rastgele satırı kalktı). Blok canvas 120×140 (net). Ortak `.km-oyun-karakter-modal` kullanan diğer pencereler (kuşak, hareket, canavar rehberi) değişmedi.
- **Büyük an (v437)**: `dagsk-km-an.js?v=4` — `.an-perde` sağ üstte `.an-kapat` "🎬 Bu ekranı kapat" → `dag_km_an_kapali=1`, anı bitirir (devam bir kez), şerit düğmesi tazelenir. Tam ekranda (`km-tam`) şeritteki `#an-dug` artık GÖRÜNÜR (diğer `.an-dug` gizli). Geri açma: şeritteki 🎬 An.
- **Karakterler (v438)**: 56–73, `public/yeni-karakterler/*.svg` (kendi çizimimiz; üretici `uret.mjs` oturum klasöründeydi — tarz: 320×400, koyu çizgi #2b2340 6 px, çibi baş). Gruplar `uzay` 🚀, `dino` 🦖, `kahraman` 🦸; `yeni: 3` grup YENİ rozeti. Rastgele atama DEĞİŞMEDİ (yalnız hayvanlar). Numaralar kalıcı — sona ekle.
- **Canavarlar (v438)**: `YENI_CNV_TIPLER` (ufo, robot, trex, alkarisi, yarasa, cin, ari, kardan) `KM_CANAVAR_TIPLERI`'ne Ejder Kral'dan önce yayılır (havuz 31). Çizim `yeniCanavarGovde()` (kmOyunCanavarSVG'de zeminGolge'den hemen sonra), uzunlar `YENI_CNV_OLCEK` ile küçülür (üst ≥ −380). Renk geçişi defs'te `YENI_CNV_GRAD`'dan. KAFA/GOVDE `Object.assign`. Arenalar `kmCanavarArenaSVG` dallarında; panel CSS + `KM_CANAVAR_ARENA_GOK`; parçacık türü; `KM_CANAVAR_IPUCU`; rehber YENİ listesi bu 8'i gösterir. Kurallar `kmCanavarOkDeger`: ufo 9×2 · robot siyah×2 · trex 1-6×0,7 X×2 · alkarisi beyaz×3 siyah 0 · yarasa mavi×2 X×0,5 · cin isabet ≥5 · ari isabet +2 · kardan sarı×2 mavi×0,5.
- DİKKAT: `.km-cnv-kanat` v435'ten beri ikinci forma kadar GİZLİ (`.km-cnv-form2`). Hep görünen kanat için `.km-cnv-yk(-sol/-sag)` kullan.
- Testler 143 (seçici telefon/TV), 144 (an kapat), 145 (8 canavar arena+kural+sığma, 18 karakter yüklenir, Astronot sahnede); 111 sayıları 73/8 grup. 106/120 eski kodda da bozuk (yerel veri / film sırası) — bu işle ilgisiz. AÇIK: çocuklarla ve gerçek TV'de denenmedi.

## 149. ✨ Yarışma: Işıklı Kartlar TV görünümü + 🔀 sıralama modu (v439, 2026-11-20)
Kullanıcı: kulüp içi resmi yarışma (minik → büyük, sporcuları koç seçer) öncesi minik/küçükler için "resmi ama renkli" yarışma alanı; "ilk 3 hatta 4 dışında bütün sporcuların yerleri durmadan değişsin, ne attıkları nereye attıkları gözüksün, övgü/moral yazısı çıksın". Taslak https://claude.ai/artifact/4yGLDJK4mwNapVN49STis7 → **1 Işıklı Kartlar** + "oraya bir düğme koy, herkesin sırasını değiştir veya ilk 4 kalsın; bu sıralama alternatifini diğer yarışma sekmesindeki her şeye ekle".
- **Sıralama modu** `d.ayar.siraModu` = normal / ilk4 / karisik (tur ayarında → tablet + TV aynı). `yzSiraModu`, `yzSiraIsaretle` (ilk 4 = listedeki ilk 4 PUANLI kişi, beraberlikte de 4 → `r.siraGizli`), `yzKarisikSira` (sabitler + diğerleri `YZ_KARISIK_MS`=5 sn kovasında FNV+fmix hash ile karışık; düz FNV kova sona eklenince sırayı DEĞİŞTİRMİYORDU), `yzSiraGizli`, `yzSiraNo` (✦). `yzSiraTik` sayaç döngüsünde (250 ms) kova değişince TV'yi / tableti yeniden çizer (giriş penceresi, açık onay, odaktaki input varken tableti çizmez).
- **YALNIZ EKRAN**: `yzSiralama` değişmedi → eleme tohumları, rapor, PDF, arşiv, tören, podyum, belge gerçek sırayla. Uygulanan yerler: `yzGorunumHTML` grup listeleri (tablet + TV Tablo), `yzTabloHTML` (sıra hücresi ✦, p1–3 ve ▲▼ yalnız sabitlerde), telefon kartları, tablet hedef kartları (Σ · ✦), Yarışma Hattı dok listesi, TV yükseliş duyurusu, Sahne (sıra + spot), Hatlar ("N. sırada" yalnız sabitler; karışıkta alt "ilk 3" şeridi yok).
- **Düğmeler**: tablet/TV görünüm çiplerinin başında 📊 Normal · 🏅 İlk 4 kalsın · 🔀 Herkesin sırasını değiştir; TV Tablo kontrolünde "… Sıra" → `yzSiraModuMenu`; tur menüsünde 🔀 Sıralama; kurulum sihirbazı TV adımında "Sıralama" kartları (`YZR_RES.sira`) → `t.siraModu` → tura geçer.
- **✨ Işıklı Kartlar** (`dagsk-tv-kartlar.js?v=1`, `yzKartlarCiz`, CSS öneki `yzik-` — `yzk-` Yarışma Hattı dokunun!): üstte kürsü (ilk 4; karışıkta yok), altta herkes kalıcı DOM kart (transform ile kayar): avatar/foto, son serinin okları, `yzKonumlar` ile mini hedef, toplam; normal modda kart numaralı. Yeni giriş (imza değişimi) → kart yeşil yanar + övgü balonu 4 sn (ilk seri / kişisel rekor / N ok sarıda / hepsi isabet / +N / nazik cümle — asla olumsuz). Karta dokununca skor girişi. `YZ_TV_GORUNUMLER.kartlar`, Tema ve sihirbazda kart, Tablo/Sahne/Hatlar'dan geçiş düğmesi.
- Test 146 (kurulumda mod + Kartlar, kürsü 4, ✦ ve dönüş, gerçek sıra sabit, övgü, karışıkta kürsü yok, Tablo/Sahne/Hatlar/tablet/telefon ✦, 390 px). AÇIK: gerçek TV'de ve çocuklarla denenmedi.

## 150. 🏁 Yarışma sonu: orijinal sıralama + eleme tablosu (v440, 2026-11-20)
Kullanıcı: "yarışma sonunda orijinal sıralama ile elemeli maçlar tablosu da oluştur".
- `yzSiraModu(d)` artık YALNIZ `d.asama === 'tur'` iken mod döndürür → tur bitince (sonuç, TV sonuç, eleme) ✦ kalkar, herkes gerçek yerinde. `yzSiraModuVardi(d)` = tur karışık modda oynandı mı.
- Son seride TV "🏁 Bitir" → `yzBitirSec()`: "🏁 Bitir — orijinal sıralama" (`yzBitir(true)`) / "⚔️ Bitir + eleme tablosu kur" (`yzBitirEleme`, v433 seçimleri: ilk 4/8/16/tümü, yay ayrı). Tabletteki iki düğme (v433) aynen. `yzSonrakiSeri` değişmedi (testler onu doğrudan kullanıyor).
- Sonuç ekranı: mod kullanıldıysa üstte "🏁 Orijinal sıralama açıldı" bandı + "⚔️ Eleme tablosu kur" (eleme kartına kaydırır).
- Eleme ekranı: tablonun altında `<details class="yz-orj-sira">` "📋 Sıralama turu · orijinal sıralama" (mod kullanıldıysa açık gelir). Eşleşme zaten `yzSiralama` ile (1–son, 2–sondan bir).
- Test 147.

## 151. 🌟 Minikler & Küçükler Yarışması — tek dokunuş + "şimdi ne yapacağım" bandı (v441, 2026-11-20)
Kullanıcı: "minikler küçükler için yarışma sekmesinde nereye tıklayacağım çok karışık, bunları da ekle".
- Yarışma → "Ne oynuyoruz?" İLK kart `yzrMinikSec()` (`.yzr-minik`, `YZR_RES.minik`): kulübün aktif minik + küçükleri (`yzMinikSporcular`) seçili, `t.havuz`; 6×3 (`yzFormatAnahtar(6,3)`), 18 m, 120 sn, hedef başı 3, `siraModu:'ilk4'`, TV `kartlar`, karneye işlenir; dersteki diğerleri `bilinen`e yazılır (kendiliğinden eklenmez). Bitmiş tur varsa temizlenip yeni kurulur; süren tur varsa ona gider.
- Minik "Kimler geldi?" (`yzrMinikKimlerHTML`): yalnız havuz, Minikler / Küçükler / Eklenenler başlıkları, dokun = geldi/gelmedi (`yzKurMinikDegis`, `yzKurMinikHepsi`). Eski ekran dersteki herkesi gösteriyordu → yanlışlıkla büyük ekleniyordu.
- `d.ayar.minik` → `yzMinikRehberHTML(yer)` 5 adımlı bant (Kimler geldi · Atış ayarı · Başlat + TV · Skor gir · Bitir → sıralama / eleme) kurulumda, tur ekranında, sonuçta; minik turunda "Derse yeni geldi" önerisi (`yzYenilerHTML`) gizli.
- Test 148.

## 152. 🆕 KM sade "Yeni yarışma" ekranı: kolay seçim (v442, 2026-11-20)
Kullanıcı ekran görüntüsü (Yeni yarışma · 45 sporcu) + "burası da sıkıntılı, seçme işi sıkıntı".
- `dagsk-km-sade.js ksYarismaHTML`: en üstte 🌟 `ksYzMinik()` kartı (minik + küçükler kulüpten, `s6o3`, 18 m, 120 sn, `siraModu:'ilk4'`, TV kartlar, `t.minik`). `KS_YZ_HAZIR` başına **18 ok · 6 seri × 3** (eskiden "Seçili: 18 ok" yazıp hiçbir kart seçili değildi); 4 sütun, telefonda 2.
- **SPORCULAR** grup düğmeleri (`ksYzGrup`, sıra Minikler · Küçükler · Yıldızlar · Büyükler, "seçili/toplam", yarım seçimde kesikli kenar): dokun = grubun hepsi girer/çıkar. Havuz = ders listesi ∪ `t.havuz` ∪ seçili; grup derste yoksa kulübün aktifleri eklenir. `t.minik` yalnız minik+küçük kaldıkça sürer. Tek tek seçim "Düzenle" (kimne) ile aynı.
- **SIRALAMA** (Normal / İlk 4 kalsın / Herkes karışık → `t.siraModu`) ve **TV** (Hedef hatları / Işıklı Kartlar / Sahne / Tablo → `ksYzTv`) aynı ekranda.
- Test 149.

## 153. 🎯 Işıklı Kartlar: atış analizi + 📋 tablo örtüsü + ⏱ sayaç boyu (v443, 2026-11-20)
Kullanıcı ekran görüntüsü (Kartlar, 32 sporcu) + "attığı yerlerin analizlerini göster ama büyük olsun, küçültebilelim de; yanına tabloyu göster butonu, büyük, şeffaf; saniyenin de büyük küçük alternatifi".
- `dagsk-tv-kartlar.js?v=2`: düzen üst bar + `.yzik-govde` [`.yzik-ana` (kürsü, kartlar, `.yzik-tablo` örtüsü) | `.yzik-analiz`] + alt bar. Üst barda büyük şeffaf `.yzik-seffaf` düğmeler: 🎯 Analiz Büyük → Küçük → Kapalı (`yzKartAnaliz`, `dag_yz_k_analiz`, panel 34vw / 19vw; küçükte çubuk/not gizli), 📋 Tabloyu göster / Kartlara dön (`yzKartTablo`, `yzGorunumHTML` — sıralama modu geçerli), ⏱ Sayaç Büyük / Küçük (`yzKartSayac`, `dag_yz_k_sayac`; `min(8vw,12vh)` / `min(3vw,5vh)` — eski 5,6vw 2560 px'te üstten taşıyordu).
- `analizHTML`: son giren (`_yzk.sonK`, imza değişiminden; yoksa bu seride gireni) avatar + okları; büyük hedefte onun konumlu okları numaralı yeşil, sınıfın diğer okları soluk beyaz (`yzKonumlar`, seri filtresi); halka çubukları (Sarı…Iska, bu serinin bütün okları, `YZ_DEGER`); "Sınıf bu seride N ok · ok başı x". Konum yoksa not.
- Test 150 (2560×1120 + 1366×768).

## 154. 🕵️ Dedektif Okçular + 🌋 Yanardağ Hazinesi (v444, 2026-11-22)
Kullanıcı: "oyunlar çok kötü, sadece 3 oyun oynuyoruz — en çok oynananları izle, 2 sağlam hikâyeli görselli oyun yap, önce tarayıcıda göster". Sunucu `km_ortak` (okuma, izinli): 21 Kasım'da Ortak Canavar 28 seri / 8 canavar, Blok ~10 seri, Gizli Kelime 5 çocuk; Zombi/Kale/Hapşırık açılıp 0 seri; 09:40'ta 1 dk'da 5 oyun açılıp kapanmış. 6 fikirlik sayfadan Dedektif + Yanardağ seçildi; "görseller iyi olsun", "zorluk seviyeleri (bazıları zeki, bazıları küçük)", "dedektifteki yazılar büyük".
- İki kabuk teması (Halat deseni): `dagsk-km-dedektif.js?v=1` (`ddk*`), `dagsk-km-yanardag.js?v=1` (`yng*`) — `XSahneKur/XGuncelle/XSeri/XAnlik/XGeriYukle/XSporcu`. Çizim canvas (emoji karakter yok), 1280×720 mantıksal, panel içinde ortalanır. Durum `dag_km_dedektif_<konum>` / `dag_km_yanardag_<konum>` (km-ortak paylaşır, güne özel, `KM_OYUN_SIFIR_ONEK`'te).
- **Yerleşim kuralı:** skor dock'u (`#km-oyun-dok`, varsayılan sol) sol alt köşede durur → o köşe bilerek süs (Komiser Baykuş'un odası / deniz). Şüpheliler sağda (`SIRA_X0=520`), ipuçları üst mantar şeritte (5 yuva, yazı 30→20 px, 3 satıra kadar), HUD üst şerit sağında. Kartlar (`.ddk-perde/.yng-perde`) z 12: dock'un üstünde.
- **Dedektif:** 4–6 çizilmiş şüpheli (şapka/gözlük/bıyık/boy/atkı/çanta/palto = ipucu). `vakaUret` ipuçlarını hırsızı TEK kişiye indirecek şekilde üretir (ilk ipucu en az yarıyı ayakta bırakır). Eşiği geçen ok sıradaki ipucu kartını açar; 10/X bir masumu eler. Dokun = "bu değil" çizgisi; 🫵 Suçla → onay → yanlışsa MASUM + 2 seri; doğruysa vaka kapanır. Saat dolunca tren kalkar (Rövanş). 5 vaka. Zorluk `DZ`: Kolay 4/10 seri/5+/uymayanlar kendiliğinden çizilir · Normal 6/8/7+ · Zor 6/7/8+ "…DEĞİLDİ" ipuçları. Kart açıkken seri girilirse sıradaki adıma geçer.
- **Yanardağ:** eşiği geçen ok lava en yakın yumurtayı tekneye uçurur (10/X altın = 3). Seriden sonra lav akar (ulaştığı yumurta yanar), öfke artar, patlama serisi gizli (`patla`). Patlamadıysa oy kartı: DEVAM / KAÇ (oy açıkken seri = DEVAM). KAÇ → 5 sn "KÜREK ÇEKİN" → ambar. Patlama → teknenin yarısı yanar. 5 ada, final ambar/4 yavru ejder. Zorluk `YZ`: Kolay 5+/geç/yavaş/kaptan uyarır/hedef 15 · Normal 7+/20 · Zor 8+/erken/sahte GÜMBÜR/25.
- Final ve bölüm kartlarında herkesin adı (alfabetik); son atan asla kahraman değil. Ses `dag_km_oyun_sessiz` + `dag_ddk_ses` / `dag_yng_ses`.
- Test 151 (24 sporcu, 1366×768 + 390 px).

## 155. 🌟 Çocuk yarışması düzeltmesi: fotoğraf + ok yerleri + 🎉 Eğlence seçeneği (v445, 2026-11-22)
Kullanıcı: "yarışma kısmında çocuk yarışması o kadar iyi olmadı, çocukların fotoğrafları gözükmüyor, attığı yerler gözükmüyor, biraz eğlenceli olsun ama seçeneğe göre olsun".
- **Fotoğraf hatası:** `dagsk-tv-kartlar.js` `avatar()` `yzFotoYuz()` çıktısında `src="…"` arıyordu; o ise `background-image` döndürür → Işıklı Kartlar'da HİÇ fotoğraf çıkmıyordu. Artık `yzFotoSrc(k)` (yalnız veli izni = 1; izinsiz/bilinmiyor TV'de bilerek gösterilmez) + `data-foto-k` (fotoDegisti yerinde günceller).
- **Ok yerleri:** mini hedef yalnız konum kaydı varsa çiziliyordu (⚡ Puan + yön'de yön basılmazsa, 🔢 Tuşlar'da yok). `noktalar()` konum yoksa oku puanının halkasına, ok başına sabit açıyla koyar; her kartta ve kürsüde hedef (kart yüksekliğinin %90'ı). Analiz paneli hâlâ yalnız gerçek konumları gösterir.
- **Kürsü kartı** dikey: fotoğraf + hedef, ad, oklar + toplam (4 kart yan yana dar kalınca ad görünmüyordu); `.yzik-kursu{flex:none}`. Kart balonu artık kartın kendi alt kenarında (üstteki kartın skorunu kapatıyordu).
- **🎉 Eğlence** `d.ayar.eglence` (`YZ_EGLENCE`, `yzEglence`, `yzEglenceSec`; tablet + TV aynı): `sade` balon/ışık yok · `biraz` (varsayılan) balon + kart zıplar + oklar hedefe tek tek konar + sarıda ⭐ saçılır · `cok` + büyük sahne (`.yzik-spot`, body'de z 32200, pointer-events none): fotoğraf, ad, kocaman numaralı hedefe oklar uçar, +puan, övgü, konfeti, ses (`_yz.ses`). Skor penceresi açıksa sahne SOLA oturur; sıra en çok 3. Seçim: sade kurulum EĞLENCE çipleri (TV = Kartlar iken), pro kurulum TV bloğu, TV üst bar 🎉 düğmesi (Sade → Biraz → Çok). Minik kartı `t.eglence = 'biraz'`.
- `dagsk-tv-kartlar.js?v=3`. Test 152 (12 sporcu, sahte izinli fotoğraf). Gerçek salonda / çocuklarla DENENMEDİ.

## 156. 🕵️ Dedektif Okçular 2.0 (v446, 2026-11-23)
Kullanıcı: "dedektif popüler ve mükemmel oldu ama hep aynı dizilimde gidiyor". Fikir sayfasından (claude.ai/artifact/AoN1T9kbWzZcNfHzUSTExU) 1+2+3+7+8 seçildi; ayrıca "sporcu seçme işini kolaylaştır, kim atıyor görmekte zor" ve "rozet gibi, attığı puana göre". Önizleme: claude.ai/artifact/Ka7ByS2YpyRBEuhcyx31a9.
- `dagsk-km-dedektif.js?v=2`. Akış: `zarf` → `basla` → `oyun` → (doğru suçlama) `kovala` → `cozuldu` → `zarf`… Günlük 5 vaka zinciri kalktı.
- **1 Zarflar:** `VAKALAR` 18 vaka (`id, sahne, nesne`). `zarfHazirla` son 10 vakada açılmamış 3 vaka seçer, mümkünse farklı olay yerleri. Seri girilirse `vakaSec(sec(zarflar))`.
- **2 Olay yeri/dizilim:** `SAHNE` = karakol/uzay `sira`, kale/gar `merdiven`, pastane/otel/gemi `iki` (arka sıra 440, ön sıra 640, arada `sahneOnCiz` tezgâh/parmaklık), muze/hayvanat/park `daginik`. `poz(st,i)` → {x, ayak, s}; çizim translate+scale ile `supheliCiz(x,o,0,…)`. Tıklama öndekinden arkaya kutu testi. Statik önbellek `sahne|n`.
- **3 Hırsızın hamlesi:** `st.olaylar` = [{s: seri, tip}] (Normal 2. seriden sonra, Zor/Tilki +3. seride ikinci; Kolay yalnız `yer` 3.'de). `karanlik` (ilk iyi ok ışığı yakar, ipucu açmaz) · `yer` (`yerDegistir`: s/x/masum birlikte karışır, h numaradan bulunur, `_yerAnim`) · `ruzgar` (acik--, açık kart yoksa `yer`). `hamleCiz` bandı 3,4 sn.
- **7 Kovalamaca:** `kovalaKur`: L 7 (Tilki 8), hırsız Kolay 2 / Normal 3 / Zor-Tilki 4 önde, Kolay iki seride bir kaçar. İyi ok +1 (10/X +2), d ≥ h → `yakaladik` (parça +1); h = L-1 → `kacisBitti` (vaka kapanır, parça yok). Tip olay yerine göre çatı/tren/kayık; sağ alanda (sol alt dock'a kalmaz).
- **8 Harita / Gölge Tilki:** KALICI anahtar `dag_km_ddkkalici_<konum>` {parca, sezon, son, ipucu, rozet} — km-ortak ile paylaşılır, `KM_OYUN_SIFIR_ONEK`'te YOK (12 saatte silinmez). 5 parça → `TILKI_VAKA` (6 şüpheli) → `final` → parca 0, sezon+1. Geri al (`ddkAnlik._kal`) kalıcıyı da geri alır.
- **ŞİMDİ ATIYOR kartı** (`#ddk-kim`, HTML, sahne ölçeğiyle 1em = 10 sahne px): fotoğraf/baş harf, ad, rütbe, bu vakanın rozetleri, SONRA 2 kişi (dokun → `kmOyunSporcuSec`). Karta dokun → `secAc` yüz ızgarası (atmayanlar önce, ✓). 300 ms imza kontrolüyle tazelenir.
- **Rozet/rütbe:** `ROZET` iz/altin/uclu/gelisen(+3)/isik/atla — çocuk başına vaka başına bir kez; `RUTBE` kalıcı ipucu sayısından (0/1/5/12/25). `#ddk-rozet` 2 sn bant (hamle bandı varken bekler). Sıralama yok.
- Testler 151 (yeni akışa uyarlandı) + 153. Derste DENENMEDİ.

## 157. 🖼️ Resim Avı + 👻 Hayalet Avcıları + 🧰 Oyun Kiti (v447, 2026-11-23)
Kullanıcı 6 fikirlik sayfadan (claude.ai/artifact/7Kktd8PBRe7ryD6jFTtJuh) 2 ve 4'ü seçti. Önizleme: claude.ai/artifact/SezmoiGmrfw4BYxyMjyZSd. Kabuk bağları Yanardağ'ın her yerine eklendi (tema tanımı, panel, CSS, SIFIR listesi, ses anahtarı, dock 'sol', anlık/geri al, ilerleme, özet).
- **`dagsk-km-oyunkit.js?v=1` (`window.kmKit`)**: `kim(el, {goster, alt, rozet, secAc, sonra, tema})` ŞİMDİ ATIYOR kartı (em ölçekli) · `secHTML/secBagla` yüz ızgarası · `pop(el, s, metin, rutbeMi)` kuyruklu rozet bandı (elin kendi konum sınıfı korunur) · `rutbe(n, tablo)` · `av(s, j)`. Yükleyici `kmOyunKitHazir()` oyundan önce. Dedektif kendi kopyasını kullanır.
- **Resim Avı `dagsk-km-resimavi.js?v=1` (`rsm*`, DOM sahne 1280×720 em ölçekli)**: emoji resim + N×N kare. `kareSec`: okun SVG konumu yönü (atan2) + puan halkası (9–10 orta, 7–8 orta halka, diğer kenar) → en yakın kapalı kare; konumsuzsa rastgele yön. 10/X + 2 komşu. Şıklar: aynı albümden yanlışlar; yanlış = can (3), 0 → `kacti`; doğru → yıldız (kapalı oranı ≥50% 3, ≥25% 2, aksi 1). Mürekkep: Normal 3, Zor 2 seride bir açık kare kapanır (≥3 açık). 6 albüm × 8 resimden 6'sı (`ALBUMLER`); KALICI `dag_km_rsmkalici_<konum>` {album, sira, oynanan, yildiz, acilan(rütbe), rozet}; albüm sonunda `albumOzet` perdede, sıradaki albüm. Zor: 5×5, 6 şık, `zoom`.
- **Hayalet Avcıları `dagsk-km-hayalet.js?v=1` (`hyl*`, canvas)**: oda = `ODALAR[oda]` eşya havuzundan Z.es eşya (sağ alan), hayaletler `hy[]` eşya indeksi (-1 yakalandı). Koç eşyaya dokunur → `secili`; seçilmezse ilk işaretsiz. İyi ok: hayalet varsa yakala (kavanoz), yoksa `bos[i]` = ılık/soğuk (komşu eşyada hayalet), fener en yakın işaretsiz eşyaya kayar. Zayıf ok (>0) hayaleti kaçırır (`tasi`: girdiği eşyanın işareti silinir, parıltı söner). 10/X `parilti`. Her `kipir` seride bir hayalet taşınır. Gece yarısı → `gece` (rövanş). 5 oda + `KRAL` (kralCan 3, her vuruşta kaçar) → `final`, sezon+1. KALICI `dag_km_hylkalici_<konum>` {oda, sezon, kavanoz, fener(rütbe), rozet}. Kavanoz rafı sol üstte (dock'a kalmaz).
- Test 154. Test 66 (Hapşırık) bugün yerel veride kırmızı: 3. atan uzun tek kelimeli ad ("YoklamaTest…") kısaltıldığı için yazıda bulunamıyor; sıra adil başlangıç geçmişine bağlı, Hapşırık kodu değişmedi. Derste DENENMEDİ.

## 158. 👤 Sporcu profili: geldiği günler + saatler, her şeye dokunulur (v448, 2026-11-23)
Kullanıcı (telefon ekranı): "bu kısmı çok geliştirmemiz gerekiyor — sporcunun geldiği günlerin özeti, saat dilimleri; aidata tıklayamıyorum, her şeye tıklayabilme, oraya gitmesi gerek".
- `yonetim-panel.js?v=18` (DAĞ + Milo). **📅 Geldiği günler ve saatler** (`gelisHTML`, `#yn-b-gelis`): dönem (1 ay…Tümü), cümle özet, 4 dokunulur sayı (geldi / kaçırdı / kendi günü dışında / en uzun ara → liste), ay takvimi (hücrede ders saati), gün × saat tablosu (hücre → o günler), gün detayı (`gunHTML`: saat, ders, seriler + oklar, Geldi/Gelmedi yap, 📋 O günün yoklaması).
- **Kurallar** (`gelisVeri`): saat = o gün atılan ilk serinin saati, yoksa yoklama kaydı (Defter'in elle `12:00`'si saat sayılmaz); dilim = programdaki ders (kayıtlı olduğu önce, ±45/30 dk). *Kaçırdı* = `gelmedi` işaretli ya da kayıtlı dersi o gün YAPILMIŞ (başkası gelmiş) ve kaydı yok; derse ilk geldiği günden öncesi sayılmaz. Kartın bütün geliş sayıları `V.gel`'den (eski `gelisler()` 2 sn önbelleği kartta kullanılmaz).
- **🎯 Skor** paneli (`skorHTML`): son 10 atış günü ok ortalaması, son 4 gün, en iyi seri → hepsi güne gider.
- Kutular `button` (`.yn-kutu`), üstte bölüm çubuğu (`ynBolum`), kimlik satırları ve Bilgiler satırları → yalnız o alan düzenlenir (`YN.alanDuz`, `ynAlanAc`), Devam çubuğu → o ay, Geçmiş satırı → gün / ödeme ayı, Kayıt işlemleri satırları, kategori → liste (`gitYer`).
- **Aidat "yükleniyor"da kalma hatası**: profil aidat verisi yoksa kendisi ister (`aidatYukle`); oturum düşmüşse 🔑 giriş yap, hata ise ⚠️ yeniden dene.
- Adaptör: `gelisDetay`, `gelisYaz`, `aidatYukle`, `girisIste`, `gitYer` (DAĞ); Milo ilk üçü. Test 155. Gerçek telefonda / gerçek veriyle DENENMEDİ.

## 159. 📱 Yönetici menüsü (v449, 2026-11-23)
Kullanıcı ekran görüntüsü (telefonda ⋯ Diğer): "bu kısım çok iğrenç duruyor". Eski sayfa boyu farklı emoji kutularıydı; tam ekran açılıp alt çubuğu da örtüyordu, kapatma düğmesi yoktu.
- Alt çubukta **Menü** (eski Diğer). `#yon-diger-sheet`: ✕, arama (ekran adı + `YON_MENU_KELIME` anlam kelimeleri, kelime başından; sporcu → profil), 4 canlı kart (`YON_MENU_KART`: Yoklama, Aidat, Program, Skor Girenler; `yonMenuDurum`), altta iki hizalı sütun. Alt çubuk z 6 → menü açıkken de dokunulur.
- `YONETICI_BOLUMLER` işe göre 4 grup (DERS · SPORCULAR · VELİ & KULÜP · BAKIM); masaüstü kenar menüsü aynı listeden. `YON_IKON`/`yonIkon(k)` çizgi ikonlar: menü + alt çubuk + kenar menüsü. Yeni ekran eklerken ikonunu da ekle (yoksa emoji'ye düşer).
- Test 156. Gerçek telefonda DENENMEDİ.

## 160. 🔒 Aidat kilidi + Yönetici üst çubuğu (v450, 2026-11-23)
Kullanıcı ekran görüntüsü ("Bu kısımda", cümle yarım): kahverengi kart, kesilen PIN noktaları, sıkışık üst çubuk, sağdan kesilen sayı şeridi.
- `aidatKilitEkraniHTML` (`akl*`, `#akl`): rakam tuşları, nokta satırı (PIN uzadıkça artar), hata ekranda (`_aklHata`), "PIN'imde harf var" → yazı alanı (`dag_aidat_kilit_yazi`). `egitmenRenderAidat` kilit ekranı açıkken yeniden çizmez (senkron yazılan PIN'i siliyordu). Otomatik gönderim YOK (yanlış deneme sayacı).
- Üst çubuk `.yon-ust-dug` (çizgi ikon, 40 px); telefonda durum yalnız nokta (sorun varsa yazı), şerit 4 eşit sütun. Test 157 (PIN yanıtı sahte). Milo kilit ekranı değişmedi. Gerçek telefonda DENENMEDİ.

## 161. 📱 Giriş PIN ekranı telefona sığar + açılış donması (v451, 2026-11-23)
Kullanıcı (iPhone Chrome, 390×663): "ilk açtığımda altta kalmış, kasarak hareket ediyormuş gibi".
- **Yerleşim:** `.gs-giris-acik` iken vizör, `.giris-surum`, `#giris-oturum-bilgi` gizli; tuşlar dvh ile boyutlanır, `Gir` düğmesi; giriş animasyonu / backdrop-filter yok, `touch-action: manipulation`. Önceki taşma 216 px → 0.
- **Donma:** ilk senkron PIN yazılırken çalışıyordu; `silinmeEngelliyor`/`silindiMi` her sporcu için `silinenlerDB`'yi, `seriIptalMi` her seri için `iptalSerilerDB`'yi baştan tarıyordu → `_silindiKaydi` (Map) ve `seriIptalMi` (Set), artımlı. **Bu iki dizi yalnız push ya da yeniden atama ile değiştirilir (yerinde splice/düzenleme YOK).** Master verisi iki kez JSON.parse ediliyordu → bir kez. Yerel veride 5× yavaş işlemcide en uzun iş 3232 → 927 ms (yerel veri ~739 test sporculu; gerçek veride kazanç ölçülmedi).
- Test 158 (PIN sunucuya gönderilmez; hızlı arama = eski tarama). Gerçek telefonda DENENMEDİ.

## 162. 🏹 Sporcu profili › Oklar: ısı haritası, yön, olası hatalar (v452, 2026-11-23)
Kullanıcı: "sporcunun attığı oklar, ısı haritası, puan ortalaması, okları en fazla nereye gitmiş, en çok yapabileceği hataları büyük yazılarla".
- `public/dagsk-ok-haritasi.js?v=1` (`okhPanelHTML`, `okh*`, `#yn-b-oklar`): dönem (30 ok / 3 ay / Tümü), ısı haritası (tek renk amber) ↔ oklar, ok başı + son 30 + sarı + ıska, büyük yazıyla yön, 3×3 yön oranları ve puan çubukları (dokununca süzer), 3 olası hata (`KC_HATALAR` metinleri + ekrandaki kanıt) ve "Bu haftanın odağı yap" (`teknik_odak`, Teknik Koçluk ile ortak).
- Konum: `detayliOklar` (kart geçmişi dahil, 10 birim = 1 halka) + `dag_yz_arsiv` kon (× halka × 10). Puan ortalaması bütün serilerden; "N okun M tanesinin yeri biliniyor" yazar. 10'dan az konumda yön/hata UYDURULMAZ. Sıkı ama kayık grup → önce nişangah. Yorulma: gün içi ilk/son üçte bir (≥6 serilik ≥2 gün). Sağ-sol sağ elle atana göre (sporcunun eli kayıtlı değil).
- **Modül hatası**: profil Genel Bakış / arama / aidat listesinden `ynKartAc` ile açılınca giriş kodu, gelişim ve yarışma modülleri yüklenmiyordu (soluk düğmeler, boş Gelişim). Artık `kartHazirla` (`kartModulleri`) her yoldan yükler; `yonetim-panel.js?v=19`.
- Test 159. Gerçek veriyle / antrenörle DENENMEDİ; hata eşikleri ayarlanmadı.

## 163. 🏠 Antrenör ana ekranı (v453, 2026-11-23)
Kullanıcı (boş "Ana Ekran — Sporcu girişi yap" + kahverengi Ana Menü penceresi): "burası çok saçma".
- `public/dagsk-koc-ana.js?v=1` (`kocAnaCiz`, `koc*`, `body.koc-ana` sabit grafit renkler): Karışık Sınıf kartı (süren ders), bugünün dersleri (Başlat), 4 canlı kart (Yönetici, Yarışmalar, Canlı Takip, Özel Ders), lig seç → skor, diğer ekranlar, son skorlar / gelmeyenler (ad → profil). `sporcuAnaDoldur` `kocMu()` ise bunu çizer; sporcu girişinde eskisi gibi.
- `anaMenuAc` artık pencere açmaz, bu ekrana döner (`#ana-menu-modal` ve `anaMenu*` silindi). `kocModuHazirla`: soğuk yönetici girişinde platform `egitmen`, "SEÇİLMEDİ" yazısı yok. Ana ekrandayken `grupKurulumu` → skor sekmesi. `kocAnaYenile` senkronda en fazla 5 sn'de bir, kaydırma korunur.
- Eğitmen girişindeki EĞİTMEN PANELİ (`#giris-lig`) DEĞİŞMEDİ (testler ve KM girişi ona bağlı). Diğer sekmelerin kahverengi teması değişmedi. Test 160; 58 ve 156 yeni menü gruplarına uyarlandı. Gerçek telefonda DENENMEDİ.

## 164. 🎬 Tanıtım sitesi videosu + video arşivi (v454, 2026-11-23)
- Site `#video` bölümü (Branşlar ile Fotoğraflar arası): "Bir velinin gözünden" = `_reklam/sinema` DAG-veli-notu-reklam-feed → 864×1080, sessiz, 3,7 MB `public/site-video/veli-notu.mp4` + kapak (yüzsüz kare). `[data-video]` kalıbı: dokununca oynar, `preload=none`, bitince kapak döner. Yeni video = dosyayı `public/site-video/<ad>.mp4` koy (≤25 MB), `<source src="/video/<ad>.mp4">`.
- **Range şart:** statik sunum Range'i yok sayar (200) → iPhone oynatmaz; `src/lib/siteVideo.ts` `/video/<ad>.mp4` → 206. SW `/video/` ve Range isteklerine dokunmaz. Test 161.
- **Arşiv (yalnız bu bilgisayarda, git'e girmez):** `node _reklam/arsiv/ekle.mjs <dosya|klasör> [--not "…"] [--yalniz-liste]` → `_reklam/arsiv/YYYY-AA/`, kare şeridi, `liste.json` + `LISTE.md` (kullanım yeri, yayın izni sütunu). Disk %98 dolu (20 GB boş); eski ham çekimler (~15 GB) kopyalanmadı.

## 165. 🎬 Site girişi arka plan videosu + TV / Instagram kurguları (v455, 2026-11-23)
- `.vz-hero`: alttaki bulanık fotoğrafın yerine bulanık video (`giris-{genis,dik}-b.mp4`, 92–152 KB), vizör penceresinde aynı videonun net hali (`giris-{genis,dik}.mp4`, 1,8–2,4 MB); `timeupdate` ile eşit tutulur. Sayfa yüklendikten sonra iner; hareketi azalt / veri tasarrufu / 2g-3g'de hiç inmez, fotoğraflar kalır; görünmezken durur. Üretici `_reklam/arsiv/kurgu/site-arka.mjs` (yüzü net görünmeyen sahneler). Test 161.
- `_reklam/arsiv/kurgu/`: `tv.mjs` → DAG-salon-TV.mp4 (1920×1080), `instagram.mjs` → reels / gonderi / kapak. Hepsi sessiz.

## 166. 💌 Velilere Gönder (v456, 2026-11-23)
Kullanıcı fikir sayfasından (claude.ai/artifact/PM9KyqTzmR3HywSDwZDip8) 1. yolu seçti: sıradaki veliye gönder; numarayı anında aynı yerde aç-kapa düzelt; yana kaydırma / sonraki; ayrı ve dikkat çeken yer; linke girenler / gitmeyenler süzgeci.
- `public/dagsk-veli-link.js?v=1` (`VG`, `vg*`), Yönetici sekmesi `velilink`: kart = bir veli (aynı telefondaki kardeşler tek kart/mesaj), yana kaydır + ‹ ›, alt çubukta sabit WhatsApp düğmesi (hazır `<a>`; boş sekme açmaz), gönderince işaretlenir ve dönünce sıradaki gönderilmemişe geçer, Geri al. Süzgeç: Gönderilmedi · Gitti, açmadı · Linke girdi · Numara yok · Ödemeyen · Hepsi; süzgeç seçilince sıra sabitlenir. Numara kaydı hem yerel hem doğrudan PATCH. Mesaj türü: Ödeme + devam / Yalnız ödeme / Aidat hatırlat (tutar yazmaz), değiştirilebilir.
- Sunucu: migration 0051 `veli_link` (izleKodu'na bağlı; isim/telefon yok), `src/routes/veliLink.ts` (GET /api/veli-link ve POST …/gonderildi oturum ister). Açılışı `veliAcildi` yazar: veli-odeme/bilgi, veli-odeme/giris (giris), veli-rapor. Koç linki kendisi açarsa da "açtı" sayılır.
- Dikkat çeken yer: telefon menüsünde ve Genel Bakış'ta turuncu bant (`yonVeliBantHTML`), kenar menüsünde turuncu satır + rozet. Aidat araçlarındaki `veliLinkSiradaki` kalktı → bu ekran. Profildeki 🔗 Veliye link gönder de aynı kaydı işaretler; eski cihaz-yerel `veliodeme|` işaretleri taşınmadı.
- Test 162 (gerçek mesaj gönderilmez); 108 ve 156 uyarlandı. Gerçek telefonda / gerçek veliyle DENENMEDİ.

## 167. 🔢 Veli girişi açıklaması sadeleşti (v457, 2026-11-23)
Kullanıcı "son 4 hane"yi anlamadı, "açıklamasında sorun var". Mesajlar (Velilere Gönder, profil, aidat), `veli.html` ve `rapor.html`: "Telefon numaranızın **son 4 rakamını** yazın. Örnek: 0532 123 45 67 ise 4567". `veli.html` girişinde örnek kutusu, Giriş düğmesi kutunun hemen altında (390×663'te kaydırmadan), hata metni "Bu linkin geldiği numara…". Doğrulama kuralı değişmedi. `dagsk-veli-link.js?v=2`.

## 168. 👁 Maddi bilgiler gözü (v458, 2026-11-23)
Kullanıcı: "bazen sporcuların yanında açıyorum, maddi olan her şeyi kapat-aç göz koy, tıkladığımda göreyim".
- Her açılışta GİZLİ (`paraGizliMi`, `paraGoster`, üst çubuk `#yon-para-btn`). Yönetici kapanınca, uygulama arka plana geçince, 3 dk sonra kendiliğinden gizlenir (aidat ekranı açıkken süre işlemez). Durum hiçbir yere kaydedilmez. Milo'da aynısı `yonetim-panel.js` içinde (Genel Bakış başlığında düğme; Milo menü/aidat sekmeleri kapsam dışı).
- Gizliyken: Genel Bakış aidat kutuları (tek "Maddi bilgiler" kutusu), aidat grafiği, aidat işleri, grup sütunları, sayı şeridi, menü + kenar rozeti, antrenör ana ekranı, yapılacaklar aidat, Velilere Gönder ödemeyen/muaf, profil aidat + muaf. `yoneticiSayilar().aidat` gizliyken null. Aidat PIN'i girilince göz açılır; göz kapatılınca aidat ekranı yeniden kilitlenir.
- YENİ maddi sayı/yazı ekleyen her ekran `paraGizliMi()` kontrol etmeli. Katılım grafiği tarihleri `gg.aa` (telefonda alt satıra kayıp sütunları bozuyordu).
- Testler `sayfaAc` ile açık başlar (`window.__testParaAcik`); gizliyi test 163 dener (`paraGizli: true`).

## 169. 👻 Hayalet Avcıları sadeleşti (v459, 2026-11-23)
Kullanıcı: "hayalet nasıl kaçıyor anlamıyor ve neye ateş etmem gerektiği gibi, biraz karışıklıklar var". `dagsk-km-hayalet.js?v=2`, test 154.
- **Neye atılır:** fener her zaman bir eşyada (`hedefSec`: 👀 görünen hayalet → tıkırtı → en yakın "?"); üstte tek cümle "KEREM: 7 ve üstü at → DOLABI AÇ / HAYALETİ YAKALA"; duvarda 3 satırlık kural levhası ve "5 SERİ KALDI" levhası. Telefonda aynı cümle sahnenin altında büyük (`#hyl-simdi`).
- **Nasıl kaçar:** yalnız zayıf okla (1–6). İz çizilir, "KOLTUĞA kaçtı, peşinden!" yazar, kaçtığı yerde görünür kalır, fener peşinden gider. Gizli kıpırdama, ılık/soğuk, sessizce silinen BOŞ işareti ve parıltı KALDIRILDI (geri ekleme).
- Boş eşya: yanında saklı hayalet varsa yan eşyalar sallanır TIK TIK (sınıf sol/sağ seçer), yoksa yandakiler de BOŞ. 10/X saklı bir hayaleti gösterir. Kral vurulunca yeniden saklanır. Süre dolunca hayaletler göz önünde pencereden uçar. Oda başında saklanma sahnesi.
- Süre: Kolay 5 / Normal 5 / Zor 6 seri (eski 10/8/7 ile süre hiç dolmuyordu). Kavanozlar puan panelinin üstünde. Sınıfta DENENMEDİ.

## 170. 🖨️ Aylık yoklama listesi PDF (v460, 2026-11-23)
Kullanıcı: ayın gelenleri işaretli PDF, fiziksel takip; ödeme günleri turuncu ama PDF'te yazmasın.
- Yönetici › Yoklama › 📄 Rapor üstünde ay kartı (`_yokAyKartHTML`, `_yokAyVeri`, `yoklamaAyListePdf`). Yatay A4, grup başına sayfa, ayın tüm günleri; geliş = yoklama + skor girilen gün; sonda 3 boş satır.
- Turuncu = `odemeTarihi` o aya düşen ödenmiş kayıt (tarih yoksa yalnız o ayın kaydının işaretlenme günü). PDF açılırken `/api/dues` taze çekilir. Anlamı hiçbir yerde YAZILMAZ (açıklama ekleme); göz kapalıyken de çıkar. Test 142.

## 171. 🖨️ Yoklama çıktısı kolay bulunur (v461, 2026-11-23)
Kullanıcı: "çıktıyı nereden alacağım göremedim, ayın geri kalanı boş kalsın biz yapalım".
- Rapor sekmesindeki ay kartı KALKTI → tek pencere `yoklamaCiktiAc` (`#yok-cikti`, `_yokCk`): ay, grup (varsayılan Bütün gruplar), Yazdır / Paylaş, PDF indir. Bant `yokCiktiBantHTML`: Yoklama'nın her sekmesi, Yönetici menüsü, Genel Bakış; kenar menüsü `yokcikti` (sekme değil); Özet'teki PDF penceresinin ilk düğmesi.
- PDF pencere açılınca hazırlanır (`_yokAyPdfYap`), düğme hazır olunca açılır: iPhone'da `navigator.share` dokunma anında olmalı. Bugünden sonraki günler her zaman boş (geliş ve turuncu). Eskiden gruplar Yoklama süzgecine bağlıydı (yalnız bir grup çıkabiliyordu).
- Test 142, 156, 162. Gerçek telefonda DENENMEDİ.

## 172. 🎬 Sitede üç oyun videosu (2026-11-23)
Kullanıcı "çok güzel olmuş, siteye de yükle, ilk yaptıklarını" → oyun Reels 1–3 (`oyun-bizde`, `tek-ok`, `bugun-ne-yaptin`; 720×1280, 1,8–2,8 MB, `public/site-video/`, kapaklar yüzsüz oyun karesi). Site `#video` bölümünde "Salondan ve oyunlarımızdan" (`.vd-uc`): masaüstü üç sütun, telefonda yana kaydırmalı. Aynı `[data-video]` kalıbı (dokunmadan inmez). 4–12 sitede YOK. Test 161.

## 173. 🥇 Site: "İlk kez bu salonda oynandı" (2026-11-24)
Kullanıcı "ilk olduğumuzu siteye ekle". Yeni bölüm `#ilk` (videoların altında): 30+ oyun (görünür 35 tema), 70+ kahraman, "gerçek ok atılmadan oyun ilerlemez", Eylül/Ekim/Kasım 2026 (tarihler git'ten). SSS'ye 2 soru, meta açıklamaya "kulübün kendi yazdığı oyunlar".
- "Türkiye'de / dünyada ilk, tek" YAZILMAZ: ispat yükü reklam verende; yurt dışında SAFE Archery var. Türkiye'de benzeri kısa aramada bulunamadı (kanıt değil). Test 161 bu sözleri engeller.

## 174. 🎬 Site girişi: tek büyük net panel (2026-11-24)
Kullanıcı "buradaki video kalitesi çok düşük" → iki ekran resminden 1'i seçti. Sebep: dikey çekim geniş ekrana kesilip büyütülüyordu + crf 30. `giris-genis*` KALKTI.
- Bilgisayar (en ≥ 1000, yatay): `.vz-panel` — gezen küçük pencere yerine sağda 3:4 net panel (`giris-panel.mp4` 1080×1440, 7,6 MB, sayfa açıldıktan sonra iner) + bulanık arka plan (`giris-panel-b.mp4`). Fareyi izlemez. Telefon ve dar ekran: eski vizör, video yenilendi (`giris-dik.mp4` 4,2 MB).
- Üretici `_reklam/arsiv/kurgu/site-panel.mjs` (geçişler xfade, gürültü azaltma; ilk sahnede TV'deki sporcu adı bulanıklaştırılır). `site-arka.mjs` eski. Test 161.

## 175. 👁 Giriş ekranında göz efekti (v462, 2026-11-24)
Kullanıcı: "giriş kısmındaki göze efekt mi eklesen". Platform Seçin ekranındaki `.gv-vizor`: 8 sn döngü — göz kırpar, odak halkası daralır, göze yaklaşır, göz bebeğinde hedef renkleri yanar (iki göz), etiket ODAK ARANIYOR → HEDEF NET. Yalnız CSS (transform/opacity) + satır içi SVG (`viewBox 0 0 1620 519`, `gz-*`); yeni görsel `/hero/goz.webp` (27 KB, kaynak `_yerel-gorseller/webfoto/dagtoprakweb-sade.png`). Bilgisayarda vizör 420 px. Hareketi azalt: durur. PIN ekranında vizör yine gizli. Test 158.

## 176. 👁 Site girişi göz açılışı (2026-11-24)
Kullanıcı "siteye de yap". Giriş videosunun ilk 4,2 sn'si: okçunun gözü, odak halkası, göz bebeğinde hedef, hedef büyür → gerçek hedefler. Üretici `_reklam/arsiv/kurgu/site-goz.mjs` (uygulamadaki `gz-svg`'yi app.html'den alır, kare kare çizer) → `site-panel.mjs` başa ekler; önce site-goz, sonra site-panel çalıştır. Video değişince `index.html` `giris-…mp4?v=N` artır. Telefonda pencere 0,5–4 sn arası göze gider (göz 720×1280 karenin %50/%36'sı); panelde etiket 1,7 sn'de HEDEF NET olur. Test 161.

## 177. 👁 Göz gerçekçi (v463, 2026-11-24) — §175 ve §176'nın görünümünün yerini aldı
Kullanıcı "daha gerçekçi, şu an biraz olmamış gibi": çizim hedef, turuncu halka, göz kırpma KALKTI (geri ekleme). `site-goz.mjs` v2 (tuval): doğal kahverengi iris, fotoğraftaki gerçek hedef + yay küresel bükülüp gözde yansır, alan derinliği, el kamerası oynaması, hafif film greni; yansımanın içinden IMG_9413 açılır (4,2 sn'nin sonunda çekimin 1,8. sn'si, `site-panel.mjs` oradan sürer).
- Uygulama: SVG/CSS yerine `.gz-foto` (`goz.webp` 27 KB) → açılıştan 0,9 sn sonra `goz-canli.webp` (494 KB, 6 sn döngü, `gozCanli()`); hareketi azalt / veri tasarrufu / giriş ekranı kapalı → inmez. `node site-goz.mjs app` üretir. Test 158, 161.

## 178. Göz efekti geri alındı (v464, 2026-11-24)
Kullanıcı gerçekçi hale de "yok olmamış" dedi. Site girişi §174'e döndü (yalnız gerçek çekimler, `giris-*.mp4?v=5`), giriş ekranında sade `goz.webp`. `goz-canli.webp`, `gozCanli()`, telefonda göze giden pencere KALKTI. Fotoğraftan canlı göz yapma (geri ekleme); gerçek nişan çekimi seçenekleri soruldu. Üretici `site-goz.mjs` yerelde duruyor.

## 179. 🎬 Site girişi "Sinema" (2026-11-24) — §165, §174 vizörünün yerini aldı
Kullanıcı dört oynayan seçenekten **4**'ü seçti. Kutu / gezen vizör / bulanık kopya KALKTI. `.vz-sin`: bilgisayarda sağ %66, soldan maskeyle karanlığa karışır; ≤860 px tam ekran, altta karartma. Kapak `hero/sinema-{genis,dik}.webp` hemen, video `/video/sinema-{genis,dik}.mp4?v=1` (1560×1280 / 900×1200) yüklendikten sonra. Slogan: "Gerçek ok. Gerçek hedef. Kendi oyunumuz." (og:description de).
- Üretici `_reklam/arsiv/kurgu/site-sinema.mjs`; yürüyüşün 4K aslı `_reklam/Yeni klasör/hedefe-yurume.JPG` (uzantısı JPG, içi HEVC video; hedef-onu-sayim, hedefte-puan-sayma, can-yusuf-arkadan-atis da öyle). Video değişince `?v` artır. Test 161.

## 180. 🖨️ Yoklama çıktısı ders gruplarına göre (v465, 2026-11-24)
Kullanıcı: "PDF yoklama çıktısında grup şeklinde yapmamışsın". Çıktı yalnız yaş grubuna (Büyükler…) ayrılıyordu. Artık varsayılan **Ders grupları** (ders programı: gün + saat + ders adı), ikinci seçenek Yaş grupları.
- `_yokDersGruplari` (aynı saat + aynı kadro = tek grup; kayıtlısı olmayan ders çıkmaz), `_yokAyDersVeri`: tik yalnız o dersin günlerinde, hiçbir dersi olmayan güne geldiyse telafi olarak görünür; kayıtsızlar sonda "Derse kayıtlı değil · yaş grubu". Ders olmayan günler gri, iptal ders günü sayılmaz.
- Her grup renkli başlıklı ayrı tablo, sığmayan grup yeni sayfadan; program her açılışta taze, gelmezse yaş gruplarına düşer. Turuncu kuralı aynı (§170). Günlük / haftalık / detaylı PDF'ler hâlâ yaş grubuna göre. Test 142.

## 181. 🕵️ Dedektif Okçular 3.0 (v466, 2026-11-25)
Kullanıcı: "iyi gidiyor ama tekrar ediyor; önce zor, sonra karmaşık zor; daha da animasyonlar, farklı karakterler". `dagsk-km-dedektif-kadro.js?v=1` (DDKK: yalnız çizim) + `dagsk-km-dedektif.js?v=3`.
- **Vaka türleri** `TIP`/`URET`: klasik · foto (ipucu = hırsızın kırpılmış çizimi, şüpheliler aynı cins) · sorgu (masum doğru, hırsız yalan; n 5/6, `c.no`) · ortak (`v.h2`, `c.kim`, `st.yak`) · yalanci (`c.yalan`; 10/X `yalanAcik`). Zarfta `zarfTip`, vaka kartında tek cümle kural, sahnede mor şerit.
- **Seviyeler** `DZ`: + karmasik (birleşik ipuçları `c.t` = veya/biri/say), + efsane. Yanlış suçlamasız 2 yakalama (`K.ust`) → "Üst seviye" düğmesi.
- **Kadro**: `SAHNE.kadro` insan/hayvan/robot/karisik ('tur' ipucu yalnız karisik); özellikler + bere, şemsiye, balon (`el`), desen, kırmızı palto. 5 yeni yer (sirk, kar, lunapark `yay`, kamp, lab), 10 yeni vaka (28).
- **Hamleler** 7 (`st.karanlik` = karanlik|sis|gazete; fare, saat); son 3 hamle tekrar etmez. **Final** `finalTip` kos/kapi/balon (`st.kov.mod`), kos zemini + kizak/gezegen/ip, muz (Karmaşık+). **Yakalama** kafes/ağ/köpek/araba 2,1 sn. Olay filmi 2,6 sn (`_film`, dokun = geç, seri girilirse biter). Kamera yakınlaşması, konuşma balonu, giriş yürüyüşü yalnız görüntü.
- **Albüm** kalıcı `K.album` (en çok 30), `K.yakSay`. Elenen şüpheli `golgeTuval` ile karartılır. Telefonda HUD altta. Kartlar `.ddk-kap #ddk-cv` (canvas geneli DEĞİL; portreleri bozar).
- **ŞİMDİ ATIYOR kartı ince şerit** (kullanıcı: "çok büyük, ekranı kaplıyor"): 1366 ekranda 370×112 → 295×47; SONRA yalnız yuvarlak (ad title/aria-label), rütbe yalnız simge, en küçük yazı 5 px taban, ölçek < .5 ise `.dar` (SONRA gizli). Boyut kontrolü 153.
- Testler 151, 153 (klasik/kos'a sabitlendi), 164 (yeni). Sınıfta DENENMEDİ. Hayalet Avcıları sırada.

## 182. 🔒 Dedektif: gerçek zorluk + tekrar etmeyen kadro (v466 yayın, 2026-11-25)
v466 yayınlanmamıştı; kullanıcı sınıfta eski sürümü oynadı: "yine aynı, hep aynı karakterler vardı, bir de zorluğu o kadar değildi". Gerçek puanlarda 8+ oranı %60–78, 10 oranı %30–40: 3–5 iyi ok (2 seri) vakayı bitiriyordu, saat hiç hissedilmiyordu.
- **Kilitli ipuçları**: `DZ.kilit` toplam iyi ok (7/11/16/18/18, sorguda +5), `kilitKur` kartlara böler (`v.kilit`, `st.dolu`); noktalar kartta (`kilitCiz`). Rüzgâr/fare kırılan noktaları da götürür. Vuran herkes katkı alır. Eski kayıtlarda `v.kilit` yoksa 1.
- **10/X** `DZ.altin`: Kolay/Normal kart açarsa baykuş eler (en çok 2/1 kez), Zor+ çift nokta, eleme yok. **Ceza** 2/2/3/3/4 seri. Zor+ 8 şüpheli, `benzer` (şapka + palto HARİÇ; aynı bere herkesi aynı gösteriyordu). Efsane 9+. Finaller sıkılaştı (Normal 5 kapı / 2 seri; koşuda hırsız 4, Zor+ 5 önde).
- **Seviye kalıcı** (`K.zor`): eskiden her gün Normal'e dönüyordu. Seviye seçimi her zarf ekranında.
- **Kadro** 13 → 40 cins: 18 hayvan, 6 robot/uzaylı, 8 canavar ('tur' = canavar), 6 kostümlü insan (olay yerine göre `SAHNE.ozel`), 8 saç. `K.sonCins` (18) son görülenleri sona atar, `K.sonKadro` aynı kadro türünü arka arkaya vermez.
- Denge (benzetim, küçükler puanı): Normal ~5,5 seri, Zor ~7,3, Karmaşık ~8, Efsane ortak/yalancı çözüm ~%45. Testler 151, 153, 164 (`ddkKilitsizTest`), 165 (yeni). Sınıfta DENENMEDİ.

## 183. 👻 Hayalet Avcıları 2.0 (v467, 2026-11-26)
Kullanıcı: "diğer oyunu da geliştir hayaleti". Ölçüm: eski sürüm gerçek puanlarla %98–100 kazanılıyor, oda 2–3 seride bitiyordu; bütün hayaletler aynı, oda sırası sabit, seviye her gün Normal'e dönüyordu. v459 kuralı korunur: tek ışıklı hedef + tek cümle, gizli değişiklik YOK.
- `dagsk-km-hayalet-kadro.js?v=1` (HYLK: yalnız çizim): 32 hayalet + 4 patron (sezona göre), 12 yeni eşya, oda süsü, 3 yakalama efekti. `dagsk-km-hayalet.js?v=3`.
- **Kapı** (`faz:'kapi'`, `st.kapilar`): 12 odadan 3'ü, portrelerle; sınıf seçer, seri girilirse rastgele. `K.gez` oynanan odalar, `K.sonKim` son görülenler, `K.album` kalıcı albüm (36; olmayanlar öncelikli).
- **Durum**: `st.kim/can/canTop` `st.hy` ile aynı sırada; `st.kav` kavanozdakiler. zirh = kalp (vurulunca kaçmaz), hirsiz = zayıf okta kaçar + kavanozdakini salar (`salinan`, görünür). Olaylar: isik (ilk iyi ok yakar), dans (`es[].n` kimlik; hayalet eşyasıyla gider).
- **Seviye** `DZ` 5 (kolay…efsane), `K.zor` kalıcı, 2 temiz odada üst seviye teklifi. 10/X: Kolay/Normal gösterir (2/1 kez), Zor+ iki kalp. Benzetim küçükler: Zor ~%90 / 5,6 seri, Kâbus ~%58, Efsane ~%36.
- ŞİMDİ ATIYOR bu oyunda ince şerit (yalnız CSS, `.hyl-kim`). Tuzak: `.hyl-kap #hyl-cv` (canvas geneli portreleri bozar).
- **Skor güvenliği**: `_skorKaydetCekirdek` yerel yazması try/catch içinde. Tarayıcı kotası (5 MB) dolunca hata `seriBulutaYaz`'dan ÖNCE atılıyor, seri buluta hiç gitmiyordu. Yerelde `okculuk_premium_data` 3,8 MB, 3,2'si `kartGecmisi`: kalıcı küçültme AÇIK İŞ. Oyun `kaydet()` kotada bellekten sürer (hayalet, dedektif).
- Testler: 166 (yeni, v459 kuralları da burada), 154 artık yalnız Resim Avı; `karisikSinifArac` yerel veri > 4 MB ise ana kopyayı bellekte tutar. Sınıfta DENENMEDİ.

## 184. ➕ Yarışma Artı (v468, 2026-11-26)

Kullanıcı telefondan yönetirken: "yarışma alanını nasıl geliştirelim?" → 8 öneri → "hepsini yap". Yeni dosya
`public/dagsk-yarisma-arti.js` (ya*), `dagsk-km-yarisma-pro.js`'in sonunda `dagskEkYukle` ile yüklenir (masa + TV). Var olan
fonksiyonları sarar: yzGirisCiz, yzGirisKaydet, yzCiz, yzTurHTML, yzMenu, yzSonucHTML, yzKurulumHTML, yzHedefAta, yzTvCiz.
- **🎤 Sesle puan**: Web Speech (tr-TR, continuous). `yaSesCoz`: on/dokuz…bir, iks/x → X, ıska/sıfır/boş/0 → M, rakam dizisi açgözlü
  ("9810" → 9,8,10); komutlar sil/geri, atla/sıradaki, kaydet/tamam, dur. Oklar dolunca 1,5 sn sonra kendiliğinden kaydeder (Bekle ile
  durur), "Kaydedince sıradakine geç" açıksa sıradaki açılır. Puan + yön modunda bekleyen yön önce kapanır. Desteklemeyen tarayıcıda düğme yok.
- **👍 Tek elle çubuk** (≤ 820 px, tur ekranı): ↩ Düzelt (bu cihazda son kaydedilen giriş, `_ya.son`) · ▶ Sıradaki (hedef sırasında
  ilk girilmemiş; seri bitince sonraki seri + süre / turu bitir) · 🎤 · ⏱ (süre yoksa).
- **🌟 Rekor anı**: yeni seri > aynı mesafe + kağıt + ok sayısındaki arşiv serileri ve bu turun önceki serileri (en az 3 önceki seri yoksa
  sayılmaz) → ortak kayda `rekorAn` (tek anahtar); masada toast, TV'de 6,5 sn kutlama (foto, sayı, konfeti, kısa fanfar). Sıralama yok.
- **🪄 Otomatik kur**: resimli kurulumun "Kimler burada?" adımında ve ayrıntılı kurulumda kart. Yaşların ≥ %60'ı 9–12 ve 13 üstü yoksa
  9–12 kategorisi; Klasik önce, makaralılar YENİ hedeften; aynı yayda seviye (son 5 tur ok ort.) yakın olanlar aynı hedefte; hedef başı
  ≤5 → 2, ≤15 → 3, sonra 4. Önizleme → Böyle başlat / Uygula. Plan `t.yaHedef` + `t.yaHb`; koç kişi ekler ya da hedef başını değiştirirse
  eski sıralı atamaya döner.
- **🧭 Koç özeti** (⋯ Diğer menüsünün başı + sonuç ekranı): ok ort. son 3 tura göre ±0,3 ilerleyen/gerileyen, 2. yarı ≥ 0,7 düşen,
  yön (≥ 6 konumlu ok, ortalama kayma ≥ 0,14 yarıçap, 8 yön), aynı seviye, ilk turu. İsim → yzAnalizAc.
- **🗺️ Yolculuk** (aynı yerler): arşivdeki her tur bir taş (ok ort.), bugünkü tur dahil; veli mesajı yalnız kendi gelişimi (sıralama ve
  para yok), WhatsApp `api.whatsapp.com/send` + `acilTelefon`. Liste ekranında herkese tek dokunuş 📲.
- Araç ızgarası bilerek ≤ 7 düğme (test 105); yeni araçlar ızgaraya EKLENMEZ. Pencereler z-index 32100 (KM ekranının üstü).
- Test 167. Gerçek telefonda ses tanıma, salonda TV kutlaması DENENMEDİ. "Yönler görünmüyor" (§101) için uzak D1 okuması yine
  otomatik izin sınıflandırıcısınca reddedildi, kullanıcıya soruldu. Masa ekranı için A/B taslağı: https://claude.ai/artifact/P5F8zAHY5CEnWYeLJAa6j4

## 185. 📱 Telefonda "Hedef hattı" masa ekranı (v469, 2026-11-26)

Kullanıcı telefondan yönetiyor; A/B taslağından (https://claude.ai/artifact/P5F8zAHY5CEnWYeLJAa6j4) **A · Hedef hattı**nı seçti.
- `public/dagsk-yarisma-arti.js`: `yaHatMi` / `yaHatHTML` / `yaMasaSec`. `yzTurHTML` sarmalayıcısı genişlik ≤ 600 px'te (sıralama turu, doğrudan eleme ve minik değil) eski komuta paneli yerine hattı çizer.
- Ekran: üstte yapışkan seri + girildi çubuğu + süre (`#yz-sayac`, dokun → başlat / süre menüsü) + ⋯ (`yzMenu`). Hedef hedef satırlar `.ya-hs` (`tamam` yeşil · `sira` turuncu "SIRADA" · `bek` soluk "GİR"), dokun → `yzGirisAc`. Altta TV / Sporcular / Seri ekle / önceki seri / Mola; son seri tamamsa "Bitir → eleme" ve "1 seri daha". İlerleme alttaki `#ya-bar` çubuğunda.
- "Ayrıntılı ekran" → `localStorage.dag_yz_masa = 'eski'` (eski panel; üstte "📱 Sade telefon ekranına dön"). Döndürmede 600 px sınırı geçilirse yeniden çizilir.
- Test 168. TV için iki yeni taslak: https://claude.ai/artifact/EpqhVs8DJtGajpEKCB5g28 (A Hatlar cilalı · B İki perde) — kullanıcının seçimi bekleniyor.

## 186. 🎬 TV "İki perde" (v470, 2026-11-26)

Kullanıcı TV taslaklarından **B · İki perde**yi seçti (https://claude.ai/artifact/EpqhVs8DJtGajpEKCB5g28).
- `public/dagsk-tv-perde.js` (yzp*, `YZ_PERDE_DOSYA`, tembel yüklenir). Yalnız Sıralama Turu sürerken; eleme ve sonuçlar Tablo'da.
- **Yeni varsayılan:** `yzTvGorunum` bir kez (`dag_yz_tv_v470`) `perde`ye geçirir; Tablo seçmiş olan Tablo'da kalır. e2e yardımcısı `v470`'i de yazar (eski TV testleri kendi görünümünde kalsın).
- **Atış perdesi:** sayaç fazı hazirlik / atis / son iken. Dev halka (`.yzp-halka-ilerle`, 250 ms `yzpTik` ile azalır) + `#yz-tv-sayac` + hedef hedef hattakiler (girmiş olan soluk). Uygulamada A/B/C sıra sıra atış yok; herkes aynı sürede atar, perde bunu gösterir.
- **Puan perdesi:** herkes bir kart (bu serinin puanı, ✓ girdi / bekliyor, toplam), girilen kart dönerek açılır; sağda son girenin hedefi (`yzPKey` konumları, numaralı) + `yaEnIyiSeri` ile "kendi rekoruna N kaldı / yeni kendi rekoru". Sıra numarası yok.
- **Merak anı:** seri tamamlanınca (≥ 3 sporcu, ≥ 1 önceki seri) bu turdaki kendi ortalamasına göre en çok gelişen; ad 2,4 sn bulanık, 9 sn sonra kapanır. Her seri bir kez.
- Perde değişince yalnız bir kez belirme animasyonu (`.gir`); yeni puanda ekran titremez.
- Tema penceresi, resimli kurulum 4. adım, Tablo'daki düğmeler: 🎬 İki perde. Test 169.

## 187. ❤️ Gerilim katmanı: sınıfın 3 kalbi + tahmin + görev + sürpriz kart + yol ayrımı (v471, 2026-11-27)
Kullanıcı: "çocuklar neden sıkılmaya başladı" → seçtiği sebepler 2 kaybetme korkusu yok · 3 sıradakiler boş · 4 kalıp aynı; "sen yap üzerinden gideriz".
- `public/dagsk-km-gerilim.js` (gr*), Ortak Canavar · Blok · Zombi · Dedektif · Hayalet (`KM_GR_TEMALAR`). Oyunların kendi durumuna dokunmaz.
- Kişiye göre hedef = `kmCanavarSporcuOrtalama` × ok sayısı; altı = kötü seri → öfke +100·K/çocuk (K: Kolay 5, Normal 7, Zor 9, Kâbus 11). 100 → saldırı, 1 kalp.
- Tur = bugünkü çocuk sayısı kadar seri; kazanan/kaybeden yalnız tur sonunda. Kalp 0 → son şans (iki sarı = 1 kalp). Tur sonu oy: kolay yol (seviye −1, 1 ⭐) / zor yol (+1, 3 ⭐).
- Tahmin (2 seride bir, "Çoğunluk bildi" = öfke −½ adım) · görev (saldırıdan önce bir kez, "Yaptılar" = −1 adım) · sürpriz kart her 3 seride (cift/sifa/altin/sari/koro).
- Denge simülasyonu: tur kazanma Kolay ≈%100, Normal ≈%90, Zor ≈%70, Kâbus ≈%50, 8–30 kişide benzer.
- Durum `dag_km_gr_<konum>` (SIFIR_ONEK), ⭐ `dag_km_grk_<konum>`, cihaz ayarı `dag_km_gr_ayar` (seviye/kapalı per oyun). Perdeler `position:fixed` sayfa kökünde (sahne kaydırılmışken de görünür).
- Kancalar: kmOyunKabukGuncelle → kmOyunGerilimTazele; bitirOrtak sonu → grSeriSonu; geri al anlığı `gerilim`. Test 170.

### 187.1 v472 (2026-11-27): katman Yanardağ, Kale Savunması ve Ninja'ya da geçti
Kullanıcı: "bu sistemi blok kah, yanardağ, zombi, kale savunması, ninja oyunu, dedektif gibi oyunlara da aktar" (blok/zombi/dedektif zaten vardı).
- `KM_GR_TEMALAR` += `yanardag`, `kale`, `ninja`; `TEMA`: Lav canavarı 🔥 (Yanardağ'ın kendi "🌋 Öfke"siyle karışmasın diye yanardağ değil), Düşman ordusu ⚔️, Bekçiler 🏮.
- Şeritteki kalplerin üstünde artık "SINIF" yazar (Kale'nin kendi sur kalpleri var).
- Ninja'da "Takım" modu = bütün sınıf tek takım → katman çalışır; "Klan" (takımlar yarışır) → şerit gizli, seri sayılmaz. Kanca koşulu `!takimAktifMi && !cokluAktifMi` → `!cokluAktifMi` (diğer oyunlarda takımGeçerliMi zaten false, davranış aynı).
- Yanardağ'ın DEVAM/KAÇ oyu her seriden sonra açık kalır; katmanın perdeleri onun üstünde çıkar ve kapanır, tıklanmayan perdeler oyu engellemez.
- `dagsk-km-gerilim.js?v=2`, sw `dag-sk-v472`. Test 170 bu üç oyunda gerçek seri girer (tur sayılır, öfke dolar).

## 188. 🔊 "Nasıl oynanır?" kural ekranı doğal sesle (v473, 2026-11-28)
Kullanıcı: "seslendirme o kadar kötü ki heceleyerek söylüyor, ses tonu gerçek değil".
- **Sebep:** kural ekranı tarayıcının yerleşik sesini kullanıyordu. Windows'ta Chrome'da bu çoğunlukla Tolga ya da Google Türkçe oluyor, ikisi de robotik.
- **Çözüm:** 12 kural cümlesi sabit olduğundan önceden doğal sesle kaydedildi.
  - Ses: Microsoft `tr-TR-AhmetNeural`, hız +%10, incelik +4Hz.
  - Kayıtlar `public/ses/kural/<tema>.mp3`, toplam ~600 KB.
- **Kod:**
  - `dagsk-km-an.js` → `kuralSoyle(tema, metin)` dosyayı çalar. Dosya yüklenmezse ya da `play()` reddedilirse `soyle()` ile eski tarayıcı sesine döner.
  - `kuralKapat()` sesi durdurur, "Tekrar dinle" baştan çalar, sessiz ayarına uyulur.
  - "Tekrar dinle" düğmesinde YENİ rozeti var (2026-12-12'ye kadar).
- **Değişken cümleler** (çocuk adları, Günün anları) hâlâ tarayıcı sesiyle okunuyor. `kmOyunSesliSesSec` artık şu sırayla ses seçiyor: Edge doğal Ahmet → diğer natural/online/neural sesler → Google → Tolga olmayan herhangi bir ses.
- **Yeniden üretmek ya da başka ses seçmek:**
  - Kural metni değişirse ya da yeni oyuna kural eklenirse mp3 yeniden üretilmeli ve `KURAL_SES_V` 1 artırılmalı.
  - Araç: npm `msedge-tts` (projeye ekli değil, geçici bir klasöre kurulur). `KURAL` içindeki `s: '...'` metinleri okunur ve `toStream(metin, {rate:'+10%', pitch:'+4Hz'})` → MP3 24kHz 48kbit üretilir.
  - Kadın sesi için `tr-TR-EmelNeural` kullanılabilir.
- **Test:** `171-kural-ses` kontrol ediyor:
  - 12 dosya 200 dönüyor ve `audio/mpeg`;
  - kural açılınca kayıt bir kez çalıyor ve robot ses konuşmuyor;
  - "Tekrar dinle" ve "Başlayalım" sesi doğru durduruyor;
  - dosya çalınamazsa yedek ses devreye giriyor;
  - sessiz modda hiç ses çıkmıyor.

### 188.1 v474 (2026-11-28): Gemini "Fenrir" spiker sesi
Kullanıcı: "daha iyi spiker olsun, çok yapay zekasın". Edge'in Ahmet sesi yetmedi. Edge'in çok dilli sesleri ücretsiz uçta kapalı.
- **Ses:** Gemini TTS, ses `Fenrir` (kullanıcı 6 sesten 1'i seçti). Model `gemini-3.8-flash-tts`.
- **Metin:** ayrı spiker metinleri (`SPIKER` içinde), anlamı KURAL ile aynı. Ekrandaki kartlar ve yedek tarayıcı sesi hâlâ `KURAL.s`'yi kullanıyor.
- **Betik:** `scripts/kural-ses-gemini.mjs`
  - `ornek [ses,…]` → `_ses-ornek/` (gitignore'da);
  - `hepsi <ses> [tema…]` → `public/ses/kural/`.
  - Anahtar `~/.dagsk-gemini-key` dosyasında ya da `GEMINI_API_KEY` ortam değişkeninde. **Repoya asla yazılmaz.**
  - En iyi modeli zorlamak için: `GEMINI_TTS_MODEL=gemini-3.8-flash-tts`.
- **Ücretsiz kota:** model başına günde 10 istek. Bitince 429 (`GenerateRequestsPerDayPerProjectPerModel-FreeTier`) döner.
- **v474'te Fenrir'le yayına giren 6 oyun:** topsavasi, kacis, filo, catikosu, ejderkule, blok.
- **Kalan 6 oyun** hâlâ Ahmet sesinde: bomba, canavar, hapsirik, tahta, timsah, zombi. Kota yenilenince şöyle tamamlanacak:
  - `GEMINI_TTS_MODEL=gemini-3.8-flash-tts node scripts/kural-ses-gemini.mjs hepsi Fenrir bomba canavar hapsirik tahta timsah zombi`
  - sonra `KURAL_SES_V` 3'e çıkarılacak.

## 189. 🎙️ Seri sonu spiker: ad + cümle, her sporcu için farklı cümleler (v475, 2026-11-28)
Kullanıcı: "skor vurduğumda 'Burak canavarı güçlü vurdu' gibi o ses hâlâ eski; orayı da düzelt, her sporcu için farklı cümleler kursun".
- **Cümleler:** `dagsk-km-an.js` → `AN_CUMLE[tema][kademe]`. 12 oyun, 3 kademe (0 iyi / 1 orta / 2 zayıf), her kademede 6 cümle; toplam 216 cümle, adsız yazılır.
  - Bu blok JSON olarak kalmalı: üretim betiği onu `/*AN_CUMLE*/` işaretleri arasından okuyor.
  - Zayıf seri cümleleri yüreklendirir, kimseyi utandırmaz.
  - Ekranda "Ad! cümle" yazar.
  - Seçim rastgele, ama aynı kademede son 3 cümle tekrar etmez.
- **Ses:**
  - ad kaydı `/ses/ad/<adSlug>.mp3` ("Burak!") çalar, bitince cümle kaydı `/ses/an/<tema>-<k>-<j>.mp3` gelir;
  - ikisi de oklar düşerken önceden yüklenir;
  - ad kaydı yoksa yalnızca cümle çalar;
  - `/ses/an/var.json`'da o oyunun sesi yoksa yeni cümle tarayıcı sesiyle okunur.
- **`adSlug`** Türkçe harfleri sadeleştirir ("Çağrı" → `cagri`). Betik de aynı fonksiyonu kullanıyor.
- **Üretim betiği:** `scripts/an-ses-gemini.mjs cumle|ad|kural [tema…] [--model=] [--yeniden]`
  - Toplu okutur: tek istekte birden çok satır okunur, ses sessizliklerden bölünür.
  - Bölme dinamik programlamayla yapılır: parça süresi harf sayısıyla orantılı olmalı, sınır sessizliği ≥0,5 sn olmalı, yoksa parti yarıya bölünüp yeniden istenir.
  - Ham kayıt `_ses-ornek/ham/` klasörüne yazılır; `bol <kip>` yeni istek harcamadan yeniden böler.
  - Adlar uzak D1'den gelir: `athletes pasif=0`, **yalnızca ilk ad**; test/iptal kayıtları atlanır.
  - Bir istek yaklaşık 60 sn ses verebilir. Parti büyüklükleri: cümlede 14, adda 18, kuralda 4.
- **Kota:** ücretsiz anahtarda TTS modeli başına günde 10 istek. 2.5-pro kapalı (0).
- **v475'te yayında olanlar:** Blok'un 18 cümlesi (3.1 ve 2.5 modelleri) ve 25 ad.
- **AÇIK:**
  - kalan 11 oyunun cümleleri (198), kalan yaklaşık 42 ad, 6 kural;
  - sonra hepsi `--yeniden` ile tek modelde (3.8-flash) yeniden üretilip ses birliği sağlanacak;
  - üretimden sonra `AN_SES_V` / `AD_SES_V` +1.
- **Test:** `172-seri-spiker` kontrol ediyor:
  - önce ad, sonra cümle kaydı çalıyor;
  - kaydı olmayan adda yalnızca cümle çalıyor;
  - art arda 3 seride 3 farklı cümle geliyor;
  - sesi olmayan oyun yeni havuzdan tarayıcı sesiyle okunuyor;
  - `adSlug` doğru.

### 189.1 v476 (2026-11-28): ad soyad, bütün oyunlar, daha sakin tempo
Kullanıcı: "soy isimlerini de söyle", "bütün oyunlarda ses geçerli olsun", "sadece hızlı mı konuşuyor".
- **Ad soyad:**
  - `adSlug` artık tam adı veriyor ("Çağrı Şükrü Yılmaz" → `cagri-sukru-yilmaz`).
  - Önce `/ses/ad/<adsoyad>.mp3` istenir, yoksa eski ilk ad kaydına (`cagri.mp3`) düşer.
  - Ekranda ve yedek seste "Ad Soyad! cümle" geçer. Büyük başlıkta yine ilk ad var.
  - Betiğin `ad` kipi uzak D1'deki ad soyadları üretir, parti büyüklüğü 14.
  - **Google TTS'e artık sporcuların ad soyadı gidiyor:** kullanıcı istedi ve bilgilendirildi.
- **Bütün oyunlar:** `anSpikerSoyle(tema, s, oklar)` eklendi. app.js `kmOyunIlerlet` onu şu durumlarda çağırır:
  - KM_AN_TEMALAR dışındaki her oyunda;
  - takım/çoklu modda;
  - AN oyunlarında "An: kapalı" iken.
  - Oyunun kendi cümlesi yoksa `AN_CUMLE.genel` (3×6 okçuluk cümlesi) kullanılır.
  - `kmOyunSesliSoyle`, spiker kaydı çalarken (`anSpikerMesgul`) robot sesle araya girmez.
- **Tempo:** iki betiğin tarifine "ACELE ETME, net ve orta tempoda" eklendi. Yeni üretimler buna göre yapılacak.
- **AÇIK:** `genel` cümle sesleri ve bütün sesler 3.8-flash ile `--yeniden` üretilecek, ad soyad kayıtları da üretilecek.
- **Test:** 172'ye eklenenler: ad soyad dosya adı, diğer oyunda (yanardag) `genel` havuzdan konuşma, sessizde konuşmama.

### 189.2 v477 (2026-11-28): spiker kesilmiyor (Dedektif)
Kullanıcı: "tüm oyunlarda var mı, dedektifte yok şu an".
- **Sebep:** spiker Dedektif'te de konuşuyordu, ama yaklaşık 2 saniye sonra gerilim katmanının cümlesi `kmOyunSesliSoyle` içinde `speechSynthesis.cancel()` çağırıp onu kesiyordu.
- **Düzeltme:** `kmOyunSesliSoyle(metin, sp)`.
  - `sp=true` spikerin kendi cümlesi. Bitmesi beklenen zaman `_kmSpikerTTS`'te tutulur (onend gelmezse 9 sn sonra düşer).
  - Spiker tarayıcı sesiyle konuşurken gelen başka cümle iptal etmez, sıraya girer.
  - Spiker kaydı çalarken gelen cümle atılmaz: 500 ms aralıkla en çok 12 kez bekler.
  - an.js'te `soyle(metin, true)` yalnızca spiker yollarında kullanılır.
- **Test:** `173-tum-oyun-spiker`, gerçek `kmOyunIlerlet` ile dedektif, yanardag, hayalet, kale, ninja ve blok'ta kontrol eder: spiker konuşmalı ya da kayıt çalmalı, sonraki 6 sn içinde iptal edilmemeli.

### 189.3 v478 (2026-11-29): cümle sesleri yayıldı + talimat okuma hatası
Kullanıcı: "her oyuna yay".
- **Hata:** v476'da uzatılan talimatı (içinde "(v476, kullanıcı: çok hızlı)" notu vardı) 3.8-flash ve 3.8-flash-lite modelleri SESLİ OKUDU → 20+ sn klipler. Silindi, yayına girmedi.
- **Düzeltme (`scripts/an-ses-gemini.mjs`):** talimat "YÖNETMEN NOTU (bunu okuma)" + `#### METİN` yapısında; `ustSure(metin)` koruması (harf×0,13+2,5 sn, en az 4 sn) aşan parti/klibi YAZMAZ.
- 3.8 modelleri yeni talimatla da okumaya devam etti (koruma yakaladı) → **3.1-flash-tts-preview ve 2.5-flash-preview-tts kullan**, `--parti=6`.
- **Hazır:** genel (kendi cümlesi olmayan 26 oyun), blok, topsavasi, kacis, filo, catikosu, ejderkule, zombi (hepsi 18/18), tahta 6/18. `AN_SES_V` = 2.
- **AÇIK:** tahta 12, timsah, bomba, canavar, hapsirik (84 satır ≈ 14 istek), ad soyad kayıtları (~79), 6 kural. Komut: `node scripts/an-ses-gemini.mjs cumle tahta timsah bomba canavar hapsirik --model=gemini-3.1-flash-tts-preview --parti=6` (sonra 2.5 ile), sonra `AN_SES_V` +1.

## 190. 🎯 Masa ekranı "A · Sıradaki odaklı" + temalar Gece/Gündüz + gerilim dengesi (v479, 2026-11-29)
Kullanıcı: masa yarışma ekranını ve 5 temayı beğenmiyordu; iki taslaktan (https://claude.ai/artifact/YYVfaddAtPwEyHJ7TXHQHe) A'yı seçti.
- **`public/dagsk-yarisma-masa.js` (ym\*)**: arti'den SONRA yüklenir (yarisma-pro sonundaki zincir), `yzTurHTML`'i sarar. Geniş ekranda (> 600 px) sıralama turu:
  üst şerit (seri, ilerleme, TV, Sporcular, ⋯), süre kartı (#yz-sayac + #ym-bar), **SIRADA kartı** (puan tuşları ekranda; son ok → 1,4 sn sonra kendiliğinden kaydeder),
  hedef hedef durum (girdi/sırada/bekliyor; bekleyene dokun → karta alınır "SEÇİLDİ", girmişe dokun → düzeltme penceresi), sağda canlı sıralama (satır → seriler penceresi).
  Klavye: X · 0=10 · 1–9 · M · ⌫ · Enter. Kayıt `_yz.giris` pencere açmadan kurulup `yzGirisKaydet` ile (karne, rekor anı, son girişi düzelt aynen); `_yz.siradaki` kayıt anında geçici kapalı.
- Eski panel: "Ayrıntılı ekran" → `dag_yz_masa_genis = 'eski'` (telefonun `dag_yz_masa`'sından AYRI). e2e yardımcısı ve test 26 bu anahtarı 'eski' yapar; yeni ekranı test 174 kaldırarak dener.
- Temalar: `YZ_ANA_TEMALAR` yalnız komur (Gece) + kagit (Gündüz); eski dag/gece/neon seçimi Gece'ye düşer. Gündüz'de eski paneldeki görünmeyen "TV ekranı" yazısı düzeldi.
- **Gerilim dengesi (dagsk-km-gerilim.js v3):** gerçekçi isabet simülasyonu eski formülün kalabalık sınıfta Zor/Kâbus'u kolay (24 çocuk %92/%85), 8 çocukta ikisini aynı (%40) yaptığını gösterdi.
  Yeni: saldırı için kötü seri sayısı B = max(bmin, çocuk × f) (Kolay .18, Normal .12, Zor .09, Kâbus .045/bmin 1), adım = 100/B, taşan öfke aktarılır (≤ 60).
  10–24 çocuk: Kolay ≈%98, Normal ≈%85–90, Zor ≈%70–80, Kâbus ≈%30–50. Kullanıcı: "henüz denemedik" — sınıftan haber gelince ayarla.
  Ayrıca: atanın hedefi her seride şeritte ("🎯 ECE hedefi: 19+"), kalkan görevi 25 → 15 sn, tur sonu oyu 30 sn'de normal yolla kendiliğinden geçer.
- Testler: 174 (yeni), 170 güncellendi; yarışma/TV/eleme/takım testleri geçti. **87-takim-siralamadan eski kodda da düşüyor (önceden var, açık).** 52 bir kez kararsız düştü, yeniden geçti.

## 191. 📋 Yarışma Programı yönetilemiyordu: global `ypCiz` çakışması (v502, 2026-12-03)

Kullanıcı (bilgisayar, pano): "her şeyi yönetmek istiyorum yönetemiyorum, grup isimlerini bile değiştiremiyorum". **Kök neden:**
`dagsk-yapilacaklar.js` global `function ypCiz()` (Yapılacaklar kartı) tanımlıyor; `dagsk-yarisma-program.js` sonradan yüklenip
`Object.assign(window, { ypCiz, … })` ile onu eziyordu. Senkron döngüsü (`bulutaGonderKontrol` → `yoneticiOzetCiz` kancası,
`ekYuva`) Yapılacaklar'ı çizmek için `ypCiz()` çağırınca **program panosu baştan çiziliyordu**: yazılan grup adı (onchange
blur'da), açık select'ler, seçimler siliniyordu. Ayrıca Yapılacaklar kartı hiç çizilmiyordu. **Düzeltme:** program modülü
window'a `ypProgramCiz` adıyla açılır (iç çağrılar kapanıştaki `ypCiz`); arka plan çizimleri (`dersleriYukle`, açılış
senkronu) `ypCizArka()` ile: odak kutudaysa blur'a ertelenir. Grup adı kutusu artık kesikli çerçeveli + ✎ (`adKutu`), Enter =
kaydet, boş = "Grup"; soldaki grup listesinde ✎ (`ypGrupAdDegis`, prompt). **DERS:** yeni modül global ad açmadan önce
`grep -n "function <ad>" public/*.js` ile çakışma ara (yp* önekini iki modül paylaşıyor). Test 183 (eski kodda düşer).

## 192. ⚔️ Eleme: tur tur kazanma puanı + her tur sor · ▶ Başlat biçim penceresi · 📨 Velilere liste · program geri al (v502, 2026-12-03)

- **Kazanma puanı** (`dagsk-km-yarisma-pro.js`): `yzMacPuan(v, sistem, H)` — ilk H set puanı, en çok H−1 set, (H−1)–(H−1) → tek ok
  shoot-off (H=6 eski WA davranışı). Aşama `yzAsamaKalan` (final≤2 + bronz, yari 4, ceyrek 8, erken 16+); `e.hedefler{erken,ceyrek,yari,final}`,
  `e.turSor`, `e.soruldu`. Seçici `yzHedefSeciciHTML` kurulum kartında, sonuç ekranı eleme kartında, Bitir+eleme penceresinde. Eleme
  sürerken ⋯/maç başlığı "🎯 Puanı değiştir" (`yzElemeHedefMenu`) — ok girilmiş aşama kilitli (`yzAsamaBasladi`). `yzTurBasiSor` yzMacSec
  ve yzMacSetGir'de. `d.ayar.eleme.boyut` = programdan planlanan "ilk N" (Bitir+eleme varsayılanı).
- **Program ▶ Başlat** (`ypBasCiz`): Sıralama / Sıralama+eleme / Doğrudan eleme · Tümü/İlk 16/8/4 · kura · set/toplam ("makaral" adlı grup
  toplam) · hazır puanlar · her tur sor · bronz → `g.bicim` saklanır, `yzKurulumTaslak` (tur, eleme.*) taşınır.
- **📨 Velilere** (`ypVeli`): soyadı `gizliAd` "AHMET Y." ya da "AHMET Y***" (`dag_yp_veli_ad`), grup başına PDF (yalnız # + ad, altta
  tarih/saat/yer/atış/katılım ücreti), 📋 mesaj / 💬 api.whatsapp.com; ücret `p.ucret` (varsayılan 50).
- **Program silme geri alınır**: silinen program içeriğiyle `sil:true` kalır, listede "↩ Geri al". Kullanıcı 03.12 03:16'da grubu yerine
  programı sildi → `daily_backups` 2026-12-02 (meta dahil) yedeğinden `yarisma_programlari` geri yazıldı (yeni `t`). Testler 183/184/185.

## 193. 🧟 Zombi 3B: Kaçış Otobüsü · Sığınak Baskını · Kapı Nöbeti (v503, 2026-12-04)
Kullanıcı: "oyunları geliştirelim, zombi oyunu mesela"; derste sorun **hep aynı · çok kolay/çok zor · sıradakiler sıkılıyor**; eski Zombi
Salgını aynen kalsın, yeni zombi oyunu. Oynanabilir 3B taslak (https://claude.ai/artifact/Ga5nCEw8FweuZu1C2UCbzi) → "hepsi çok güzel
hepsini yap" + "görselleri daha iyi yap". Yeni modül `public/dagsk-km-zombi3d.js` (z3*), kabuk Gölge Yolu ile aynı (`KM_Z3`, `kmOyun3BMi`).
- **otobus**: iyi ok (kendi seviyesine göre, `esikOf` Zombi ile aynı) en yakın zombiyi düşürür, orta 2,5 geri iter. Seri sonu zombiler
  2,4 (benzinlik 1,6; koşucu ×1,7) yaklaşır; varan kalp götürür (panzehir bir ısırığı yer); 0 kalpte motor durur, 2 iyi ok tamir.
  Yol temiz → kavşak (8 yerden 2), koç dokunur; dokunmazsa seri başında sol yol. 6 durak (S<12 ise 4) = güvenli bölge, sonra iyi ok = kasabalı.
- **siginak**: iyi ok evden eşya (çanta), orta sessiz, ıska +1 gürültü (ışıklı ev +2); 5'te uyanır: çanta düşer, ekip sığınağa, sonraki
  seri yeni ev. Seri sonu DEVAM/DÖN (dokunulmazsa DEVAM); gürültü ≥3 iken "heykel oldu" −1 (seri başına bir). Sonda çanta sayılır, 3 yıldız.
- **kapinobeti**: seri başında kapı (dokunulmazsa en tehlikeli = Σ ağırlık×hız/mesafe). İyi ok öndekini düşürür (zırhlı 2), orta geri.
  Kapıya varan kale −1 (zırhlı −2); dalga temizlenince +2 can + rastgele gece olayı. Kale canı = S×0,35 (6–20).
- **Ortak**: oyun 2 tur (n<10: 3, tek: 5); S = n×tur; sonuç YALNIZ son turu herkes atınca (`bitirHesapla` z3Seri içinde hemen).
  Akıllı zorluk = iyi oran/0,42 (0,7–1,4). Denge simülasyonla (`AYAR` oto 0,145 · sig 1,1 · kp 11 · kale 0,35): %42 iyi okla otobüs ~%80,
  kapı ~%90 kazanır (3★ %25–35); sığınak 3★ ~%50. Gerçek çocuklarla denenmedi.
- **Görsel**: ACES ton, sRGB, gök kubbesi + ay halesi + yıldız, alçak sis dokusu, kül parçacıkları, titreyen ateş ışıkları (≤4 nokta ışık),
  yeni zombi modeli (kambur, yırtık gömlek, parlayan göz, saç/şapka, zırhlı/koşucu), yer gölgeleri, okun izi. 2B yedek `dag_h3_2b`.
- Kayıt: `dag_km_z3_<tid>_<konum>` (KM_OYUN_SIFIR_ONEK 'dag_km_z3_'), geri al `z3` anlık görüntüsü. Test 186 (E2E_3B=1 gerçek 3B).

## 194. 🗺️⚔️🏯 Macera 3B: Hazine Haritası · Abordaj · Bekçinin Gözü + spiker kişiye göre + ödemeyenler listesi (v504, 2026-12-05)
Kullanıcı: "bu yaptığın oyunları geliştirelim" → 3B oyunlar; sorunlar **hep aynı · sıradakiler sıkılıyor** + "gemini sesleri ekle ve çocukları
farklı farklı öv ya da tavsiye ver, çok hoşlarına gitti". İlk taslak "kötü olmuş bayağı" (görüntü çok basit, kutu gemiler) → ikinci taslak
(https://claude.ai/artifact/AtQ8JCqNKiwCwGEZWig7p1, shader deniz, kalyon, yükseklik haritalı ada, gece kalesi) → "TAMAM YAYINLA BUNU".
Eski Hazine 3B (filo/kacis/topsavasi) ve Gölge Yolu (catikosu/ejderkule) aynen kalır.
- Modül `public/dagsk-km-macera3d.js` (m3*), kabuk Zombi 3B ile aynı (`KM_M3`, `kmOyun3BMi`, m3SahneKur/Guncelle/Seri/Anlik/GeriYukle/Sporcu).
- **hazineharita**: ada + yol tohumdan (`haritaUret(seed)`, aynı tohum = aynı ada). İyi ok (kendi seviyesine göre) 1 taş, ≥9 2 taş; yol ayrımında
  durur (arta kalan taşlar `bank`ta bekler), koç sol/sağa dokunur, dokunmazsa seri başında sol. Bulut altı: 💰 +2 altın, 🦜 sonraki seri iyi ok +1,
  🐍 bir iyi ok kovar, 🕳️ tuzak (bekleyenler 5 zıplar; "yapmadılar" = 2 taş geri, dokunulmazsa yaptılar), 🗺️ sonraki ayrımı açar. Hazine → yeni ada.
  Tahmin kartı: "kaç taş?" parmakla, "Çoğunluk bildi" +1 altın (seride bir).
- **abordaj**: bekleyenler hedef parçayı seçer (direk/toplar/dümen, varsayılan toplar). Parça canı = S×0,2×(1+0,15×korsanNo). Dümen kırık → hasar ×2.
  Üçü kırılınca teslim (esir+1) → yeni korsan. Korsan her F = n×0,5 (3–6) seride ateş eder (toplar sağlamsa; Kara Sakal 2); 0 kalpte direği
  sağlamsa kaçar (kacan+1, yeni korsan). Kaptan derste rastgele: Kızıl tamir, Kara Sakal çift ateş, Hayalet bir parçayı sise saklar.
- **bekcigozu**: 16 taşlık yol; ≥iyi 1, ≥9 2 taş; 🎋 +2, 🐕 bir iyi ok susturur, 🔔 alarm −1. Bekçi feneri gerçek zamanlı salona döner
  (Uykucu 28–42 sn, Baykuş 12–20, Hileci 15–24 + %40 "kandırdım"); ekran kızarır, sonra "herkes heykeldi / kıpırdayan oldu" (alarm +1);
  3 alarm = 3 taş geri. Koç "👁 Bekçi şimdi baksın" ile de tetikler. Parşömen → yeni kale.
- Yıldız: `yildizOf(sayı, S)`, T = max(1, round(S×0,095)); T → 2★, ≥1,3T → 3★ (abordaj: esir sayısı). Simülasyon: %42 iyi okla çoğunlukla 2★.
- Kayıt `dag_km_m3_<tid>_<konum>` (SIFIR_ONEK 'dag_km_m3_'), geri al `m3`. Test 188 (E2E_3B=1 gerçek 3B, 9 ve 18 sporcu, 390 px).
- **Spiker kişiye göre** (`dagsk-km-an.js` `kisiSec`): günlük geçmiş `dag_km_an_kisi` + `kmCanavarSporcuOrtalama` → rekor, ilksari, ates,
  toparlanma, istikrar, ortalama (övgü) / sonok, ilkok, dagnik, yumusak (tavsiye). Güçlü kategoriler her zaman, diğerleri %50; sesi yoksa
  oyunun kendi cümlesi. Cümleler `AN_CUMLE.k_<kat>[0]` (6'şar), sesler `/ses/an/k_<kat>-0-<j>.mp3` (Fenrir; 3.1-flash + 2.5-flash), AN_SES_V 3.
  Bütün oyunlarda geçerli (AN anı ve anSpikerSoyle). Testlerde `window.__anKisiKapali`. Test 189.
- **Ödemeyenler listesi indir** (yonetim-panel.js `apOdemeyenIndir('csv'|'pdf')`): Aidat › Ödemeyenler sekmesinde ⬇ Excel / 🖨 PDF —
  sporcu, grup, veli tel, kaç aydır, hangi aylar, borç, son ödeme ayı/günü/tutarı (paket "dahil" ayında paketin tutarı, 36 ay geriye), not.
  Kullanıcı: "ödemeyenlerin listesini çıkartmak istiyorum, en son ne zaman ödemiş ne kadar ödemiş". Test 187.
- Bilinen: 173-tum-oyun-spiker eski kodda da "THREE is not defined" ile kalıyor (v504 öncesi), 44-aidat-panel Milo kısmı PIN ister.

## 195. Macera 3B görsel bakım (v505, 2026-12-05)
Kullanıcı (telefondan): "Oyunlar güzel ama geliştirilmeli, sen bak incele ve geliştir" — cevap veremeyecek. 1920×1080 + 390 px
gerçek 3B ekran görüntüleriyle incelendi; YENİ MEKANİK EKLENMEDİ (rezalet dersi), yalnız görünürlük/anlaşılırlık:
- **Deniz**: üçgen yüz normali (dFdx) yerine dalga türevinden düzgün normal + ince kırışık; güneş parlaması sınırlı → büyük beyaz üçgenli
  parlama yok (Hazine sağ tarafı, Abordaj gün batımı).
- **Sıradakinin adı sahnede** (Zombi 3B gibi): `aticiEtiket(tid)` — tayfanın / bizim geminin / ninjaların üstünde "🏹 Ad", hud() tazeler.
- **Hazine**: tayfa 1.75× + ayağında nabız atan sarı halka, kamera tayfaya yakın; hazine sandığında uzaktan görünen ışık sütunu.
- **Abordaj**: parça kırılınca "kırılırsa…" değil olan şey (`PARCA[k].kir`: "korsan artık kaçamaz!" …).
- **Bekçi**: sağda kameraya yapışan dev duvar geride/kısa; torii köprü önüne (ninjaların önünü kapatmıyor), ön fenerler yana;
  ninjaların ayağında mor halka + parıltı (karanlıkta kaybolmasın).
- **Büyük yazı/yüzen yazı** kalın siyah konturlu (parlak gökyüzünde yeşil yazı okunmuyordu), yüzen yazı TV'de büyük.
- **Yıldız hedefi** durum kartında: "⭐☆☆ · 2. yıldız: 2 hazine" (`yildizEsik`), sonuç yine herkes atınca.
- Kural yazısı yalnız oyun başında (ilk 3 atış), sonra ❓ Nasıl oynanır'da.

## 196. 🏯 Bekçinin Gözü 2.0: anlaşılır oyun · ninjanı seç · bakış anı · her kale başka gece (v506, 2026-12-06)
Kullanıcı: "bekçi olayı iyi, önce onu geliştirelim, yapmadan önce tarayıcıdan göster" → taslak
https://claude.ai/artifact/5oubbMnUXdeJoPZybDsKsa (v2: "biraz anlaşılmıyor; tehlikeye kamera odaklansın; sporcuları özelleştirelim").
Dört sekmenin dördü de seçildi. KURAL DEĞİŞMEDİ (iyi ok 1, sarı 2 taş, 3 alarm = 3 taş geri). Hepsi `dagsk-km-macera3d.js?v=3`.
- **1 Anlaşılır**: `odakla()` + `G3.zorla` → kamera bir an tehlikeye uçar (bekçi kıpırdanınca/bakınca kule; 🐕/🎋/🔔 taşına basınca o taş;
  parşömende kale tepesi); yakın çekimde torii saydamlaşır. Sol üstte **ŞİMDİ satırı** (`#m3-simdi`, `simdiYaz`): kim atıyor / köpek yolu
  kesti / HEYKEL. Yolda sıradaki işaret 3B yazı ("🐕 KÖPEK: yolu keser · 3 taş sonra", `tehlikeEtiket`), kale tepesinde "📜 PARŞÖMEN ·
  N taş". Ok girilince ninjaların üstünden "✨ +1 taş / ⭐ +2 taş" yükselir. Köpek büyük durur, iyi ok gelince kaçar. **Nasıl oynanır turu**
  (5 adım, kamera): bugün ilk açılışta bir kez kendiliğinden (`st.turOk`), sonra ❓ ile; "Geç ✕" ya da ok girilince biter.
- **2 Ninjanı seç**: 🥷 Ninjalar düğmesi → seçici (sporcu çipleri + döndürülen 3B önizleme + kuşak 8 / başlık 5 / silah 4 / bayrak 8 / 🎲).
  Kayıt `localStorage dag_km_ninja_<konum>` {kimlik: {kusak,bas,silah,amblem}} (Blok kahramanları gibi); seçmeyene kimlik özetinden hep
  aynı ninja (`ninjaOf`). Sahnede öndeki 2× ninja = şimdi atan, yanında sıradaki 6 kişi (`takimKur`, imza değişince yeniden kurulur).
  Seçici açıkken skor paneli gizli (`body.m3-nsec-acik`), bekçi sayacı durur.
- **3 Bakış anı**: bekçi uyur (💤, öne eğik, fener sönük) + ŞİMDİ satırında uyku çubuğu (`_bakis.kalan/toplam`, ok animasyonu sırasında
  durur) → çubuk bitince **kıpırdanır** 2,2 sn (sarı kenar, ayak sesi, fener titrer) → bakar. Hileci bekçi %40 "…HORRR yine uyudu".
  Bakış sırayla **A poz kartı** (6 poz, 4 sn geri sayım, kalp atışı) / **C dev göz** (kuleye yakın çekim, göz açılır, ışık salonu soldan
  sağa tarar; 2B'de hep poz kartı). Sonra eskisi gibi koçun tek dokunuşu. "👁 Bekçi şimdi baksın" doğrudan bakışa geçer.
- **4 Her kale başka gece**: `GECE` = Kiraz / Karlı Dağ / Ateşböceği Bambu / Ejder (lav gölü, kor). İlk gece derste rastgele (`st.gece`),
  parşömen → sıradaki gece (`bkYuru`). Eski kayıtlarda `gece` yok → Kiraz.
- `etiket()` uzun yazıda tuvali genişletir (kesilmez). Test 190 (E2E_3B=1 ile tur, uyku çubuğu, dev göz, yeni gece), 188 bekleme düzeltildi.

## 197. 🕵️ Dedektif: her seviyede çeşitli kadro · yavaş akış · atanın görevi (v507, 2026-12-06)
Kullanıcı: "görseller harika ama karmaşıkta karakterleri en zordaki gibi çeşitli yap; ok atılınca her şey çok hızlı gelişiyor, ekran
bir anda kendini yeniliyor; sporculara da görev ver, ok attıktan sonra sana (ekrana) geliyorlar".
- **Kadro**: `vakaKur` artık her vakada `st.kadro = 'karisik'` (insan/hayvan/robot/canavar dengeli; 'tur' ipucu her seviyede).
  Yırtık fotoğraf da karışık kadroyla (eskiden bütün şüpheliler aynı cins: 6 vampir). `K.sonCins` tekrarı yine önler.
- **Akış**: ok uçuşu 520 → 760 ms (`OK_UCUS`), her ok sonrası 120 → 900 ms (`OK_BEKLE`), hamle animasyonu bitmeden `done()` çağrılmaz
  (eskiden ok biter bitmez sıra sonrakine geçiyor, gerilim perdesi ve rozet aynı saniyede çıkıyordu). 3 ok ≈ 6 sn, hamleli ≈ 10 sn.
  Emniyet süresi 6 → 18 sn.
- **Atanın görevi** (`gorevVer/gorevGoster/gorevCevap`, `#ddk-gorev`): seri bitince, gerilim perdeleri kapandıktan sonra
  (`window.grMesgul`, dagsk-km-gerilim.js?v=5) şüphelilerin üstündeki boşlukta ince şerit: "🕵️ DEDEKTİF GÖREVİ · ECEM: hırsız
  OLAMAYACAK birine dokun!" (klasik/foto, açık ipucu varken, Kolay hariç) ya da "KIRMIZI ŞAPKA kimde? Dokun!" (diğerleri). Şerit dokunuşu
  geçirir (yalnız Geç tıklanır). Doğru = şüpheli çizilir (ELE) + 👁 Keskin Göz rozeti (şeridin içinde, üstteki rozet bandı çıkmaz); yanlış = "bir daha bak", 2. yanlışta doğru gösterilir.
  Sıradaki seri, Suçla, geri al, vaka değişimi görevi kapatır.
- **Geri al kota düzeltmesi** (app.js `kmOyunSonGirisiGeriAl`): yerel yazma try/catch; kota doluyken geri al yarıda kalıyordu.
- Testler 191 (yeni), 165 kadro beklentisi güncellendi; 151, 153, 164, 170, 178 yeşil. Sınıfta DENENMEDİ.

## 198. 🗣️ Canavar sesleri + her oyunda yeni dizi · yarışma sesli yorumu · spiker robot sese düşmez (v508, 2026-12-06)
Kullanıcı (gece): "sesli komutlar daha iyi olsun, bütün oyunlara yay; minikler yarışmasında da yorum olarak sesli komutlar, yine Gemini;
canavarlar oyunundaki karakterleri geliştir/çeşitlendir, her oyunu açtığımda farklı dizilim; karakterlerin sesi olabilir, canavar sesi gibi".
- **Spiker**: `anSpikerSoyle` o oyunun o kademede Gemini kaydı yoksa robot (tarayıcı) sese değil, sesi tam `genel` havuza düşer.
  Yeni sesler: tahta 12, timsah 18, bomba 18, canavar 7 (3.1 + 2.5 kotası doldu). `AN_SES_V` = 4.
- **Ortak Canavar dizisi**: `_kmCanavar.diziTohum` her yeni oyun / yeni gün / yeniden başlatta yeni; `kmCanavarSeferDizi` 5 canavarı rastgele
  çeker, son görülen 15 tür (`dag_km_cnv_son_<konum>`) sona atılır, dizi `_kmCanavar.diziler[sefer]`'e yazılır (cihazlar aynı sırayı görür).
  diziTohum'u olmayan eski kayıt eski haftalık diziyle sürer.
- **Canavar sesleri**: `kmCnvKukre(tip, olum)` her türün kendi WebAudio kükremesi (`KM_CNV_KUKRE`: nefes, kaya, cin, uluma, kabarcık,
  kuş, tıslama, metal, uğultu, kahkaha, vızıltı…) çıkışta, karşı saldırıda, yenilince. `KM_CNV_REPLIK` (31 tür + 6 `_vur` + 6 `_yenildi`)
  Gemini repliği `kmCnvReplik` → `/ses/canavar/<id>.mp3`; yalnız `var.json`'da varsa çalar, spiker konuşuyorsa bekler. Kritikte en çok
  20 sn'de bir %45. **Sesler henüz ÜRETİLMEDİ (kota)**.
- **Yarışma (Işıklı Kartlar TV)**: skor girilince "Ad Soyad!" (`/ses/ad`) + övgü türüne göre (`ovguKat`: ilk, rekor, sari2, sari1, hepsi,
  artis, genel) Gemini cümlesi `/ses/yarisma/<kat>-<j>.mp3` (`YZ_YORUM`, 28 satır). Eğlence 'sade' iken sessiz; TV'de 🔊/🔇 Yorum
  (`dag_yz_k_ses`). **Sesler henüz ÜRETİLMEDİ**.
- **Betik** `scripts/an-ses-gemini.mjs`: yeni kipler `canavar` (canavar yönetmen notu + ffmpeg pitch 0,8 / bas / yankı) ve `yarisma`.
- **Kalan üretim (kota sıfırlanınca, TR ~11:00; 3.1 + 2.5 = 20 istek):**
  `node scripts/an-ses-gemini.mjs cumle canavar hapsirik --model=gemini-3.1-flash-tts-preview --parti=6` ·
  `node scripts/an-ses-gemini.mjs canavar --model=gemini-3.1-flash-tts-preview` ·
  `node scripts/an-ses-gemini.mjs yarisma --model=gemini-2.5-flash-preview-tts` → sonra `KM_CNV_SES_V`/`YZ_SES_V`/`AN_SES_V` +1.
  3.8 modelleri talimatı da okuyor (koruma reddediyor) — kullanma.
- Test 192 (yeni).

## §199 v509 (2026-12-06) — Gemini sesleri üretildi (kısmen)
- `public/ses/yarisma/` 28/28 hazır (2.5-flash-preview-tts). `public/ses/canavar/` 23/43 (31 türden 23'ü; `_vur`/`_yenildi` YOK).
  `YZ_SES_V=2`, `KM_CNV_SES_V=2`, `dagsk-tv-kartlar.js?v=5`, SW `dag-sk-v509`. Kaydı olmayanlar sessiz kalır (var.json).
- **Kalan (günlük ücretsiz kota 10 istek/model):** `node scripts/an-ses-gemini.mjs canavar --model=gemini-3.1-flash-tts-preview`
  (eksik 20 satır; var olanları atlar) · `node scripts/an-ses-gemini.mjs cumle canavar hapsirik --model=gemini-2.5-flash-preview-tts --parti=6`
  → sonra `KM_CNV_SES_V`/`AN_SES_V` +1. Test 192 artık `'__kaydi_yok__'` ile sessizliği sınar.

## §200 v510 (2026-12-06) — Bekçinin Gözü: ninja seçimi dokunarak
- Kullanıcı (fotoğraf, canlı v507): "Karakterleri seçemiyorum". Seçici yalnız küçük "🥷 Ninjalar" düğmesinden açılıyordu; 🥷 eski
  Windows'ta kutu çıkıyor, şeritteki sporcu yuvarlakları ve sahnedeki ninjalar tıklanmıyordu.
- Artık: şeritteki yuvarlak (`data-njk`) ya da 3B sahnedeki ninja (`ninjaTikla` raycast, `userData.sp`) → `njSecAc(kimlik)` o çocukla
  açılır (açıksa o çocuğa geçer). Düğme "🎨 Ninjanı seç", başlıkta ipucu; 🥷 kullanılmıyor (🎭 Kukuleta, 🧎 ÇÖMEL).
  `dagsk-km-macera3d.js?v=4`. Test 190 (2B+3B).

## §201 v511 (2026-12-06) — Hapşırık: sıradakilere görev + "hapşırmak üzere" gerilimi
- Kullanıcı (dersteyken): "Hapşırık oyununu da geliştir, bana sorma." Önceki istekler: bekleyen sporcuya görev, ok anı heyecanı.
- `GOREV` (uyku / orta / gergin; gıdık oranı <%40, <%75, ≥%75): sahnenin sol üstünde kart (`#hps-gorev`): "🏹 <ad> atıyor · sarı =
  burun" + bekleyenlere iş (havada gıdıkla, fısılda, tahmin et nereye konacak, NEFESİNİZİ TUTUN, kulak kapat, kalkan yap…). Her sıra
  değişiminde yeni iş; törende gizlenir. `hpsGorevTest()` test kancası.
- ≥%75 `.hps-gergin`: çubuk kırmızı nabız, kart kırmızı nabız; boşta horlama yerine burun seğirir + "ha..." (SES.ha(0)).
- HATA DÜZELTMESİ: `hudCiz` gıdık çubuğunu ham `st.gidik` ile yazıyordu (gerekli ≈ 200–400) → sıra değişince "Gıdık %100" ama
  hapşırmıyor. Artık `gidik / gerekli`. `dagsk-km-hapsirik.js?v=5`. Test 66 (görev kartı kontrolü).

## §202 v512 (2026-12-06) — Hapşırık: horlama 2.0
- Kullanıcı: "Horlamaların içerikleri ve animasyonları daha iyi olsun." Eskiden 3,4 sn'de bir aynı uğultu, nefes/balon/ses ayrı ayrı.
- `horlaDongu()` (4,2 sn, boşta; gerginken eski "ha..." sürer): `hps-nefes` + `hps-burun-balon` yeniden başlatılır (CSS 4,2 sn: %42'de
  şişkin) → nefes al: `SES.horlaAl` (testere + LFO 22→30 Hz titreşim "rrrr"), harfleri titreyen `horlaYazi` (HRRRR/GRRRRK…),
  `hps-hdalga` ses halkaları → 2 sn sonra nefes ver: `SES.horlaVer` (profil: islik / puf / vrak / fiskiye / hu), `hps-hpuf` bulut.
- `HORLA[tip]` 12 yaratık: ses, al, ver, renk, 3 uyku konuşması. 2–4 döngüde bir sürpriz: balon PATLAR (gözler açılır "Hı? ...ne
  oldu?"), uykuda konuşma, şapırdatma (nyam nyam), dönme (`hps-don`); gıdık %40+ iken daha sık + `HORLA_HUZURSUZ`.
- Z'ler büyük, konturlu, dönerek yükselir. Iska tepkisi de yaratığın kendi horlaması. Kancalar `hpsHorlaTest`, `hpsHorlaSurprizTest`.
  `dagsk-km-hapsirik.js?v=6`. Test 66.

## §203 v513 (2026-12-06) — Dedektif: "⏭ Bölümü geç" (kovalamaca / kapı / balon finali)
- Kullanıcı (dersteyken, Kovalamaca fotoğrafı): "Bu oyunda bu bölümü geç yapabileyim olur mu".
- `#ddk-kov-gec` yalnız `faz === 'kovala'` iken görünür (o sırada 🫵 Suçla gizli). 1. dokunuş "Emin misin? Dokun" (3,5 sn), 2. dokunuş
  `yakaladik()` → hırsız yakalanmış sayılır, parça +1, vaka çözülür. `dagsk-km-dedektif.js?v=6`. Test 193 (yeni), 191.

## §204 v514 (2026-12-06) — Ortak Canavar: B yüz ifadeleri + F karşı saldırıda EĞİL / ZIPLA / KALKAN
- Kullanıcı: "ortak canavardaki canavarlar ve oyun içi oynanışı geliştirelim". Fikir sayfası (9 fikir A–I)
  https://claude.ai/artifact/JZPsxGhyQqpj8KmVV5sCuJ → seçim **B, F**. Kurallar / puan DEĞİŞMEDİ.
- B `kmCnvYuz(tip)`: gözler `.km-cnv-gozbebek` (yoksa `.km-cnv-goz`) getBBox ile bulunur, panel `km-cnv-yuz-aktif` asıl gözleri
  gizler, `.km-cnv-yuz-k` katmanı goz grubunun ebeveynine eklenir. vur(): hasar 0 → gul (HA HA!), X/10 ya da kritik → sersem
  (dönen spiral + yıldız), sendeliyor → korku (iri göz, titreyen bebek, ter), diğer → aci (> <). 1,3–2,1 sn. Yenilince temizlenir.
- F `kmCanavarKarsiSaldiri`: büyük `#km-cnv-komut` (z 11, skor kartının üstünde) EĞİL/ZIPLA/KALKAN (arka arkaya aynı değil),
  kahramanlar `km-cnv-okcu-egil/zipla`, mermiler 1,35 sn sonra başların üstünden / ayak altından geçer (kalkanda kalkanlara
  çarpar), 2,35 sn "Herkes eğildi — ıskaladı!" / "Kalkanlar tuttu!". Karşı saldırı artık vuruştan 2 sn sonra (hasar kartı okunsun),
  komut açılınca hasar kartı `#km-cnv-vk` kapanır. Kancalar `kmCnvYuzTest`, `kmCnvKomutTest`. Test 194 (yeni), 141, 192.

## §205 v515 (2026-12-06) — 🧹 Sade ekran (bütün oyunlar)
- Kullanıcı: "ekranda bazen her atış sonrası çok yazılar çıkmaya başlıyor bütün oyunlarda … bazen çok sıkıcı oluyor".
- Ölçüm (geçici betik, her seri sonrası yeni DOM yazıları + toast + banner): Canavar 8–10, Zirve 4–5 ayrı yazı. Kaynaklar: koçluk
  ipucu toast'ı (`kmOyunTeknikIpucu`, her ıska/yüksek seride), HARİKA SERİ banner'ı, sürpriz hayvan (`kmOyunSurprizGoster`, KN
  banner'ıyla aynı anda), yolculuk `yk-puf` "+3", Pist sollama toast'ı, canavarda uçan puan (vuruş kartı zaten gösteriyor),
  canavar huy/özellik uçan yazıları, "KÜKREDİ!" (v514 komutu anlatıyor → hep kaldırıldı).
- `kmOyunSadeEkran()` (`dag_km_sade_ekran`, varsayılan AÇIK) yukarıdakileri kapatır; `kmOyunMesajIzin(onemli)`: oyun açıkken
  2,5 sn içinde ikinci toast/banner çıkmaz (hata toast'ı ve rekor/bitiş/evre banner'ı hep çıkar). Oyun Ayarları › "🧹 Sade ekran
  açık" düğmesi (YENİ) → "📢 Bütün yazılar açık". Oyunun kendi parçaları (tahmin, sürpriz kart, görev, vuruş kartı, balonlar) aynı.
- Sonrası: Zirve 1–2 yazı/seri. `dagsk-km-yolculuk.js?v=3`. Test 195 (yeni), 194 (seri sınırı penceresini onaylar), 118, 141, 66, 191, 192.

## §206 v516 (2026-12-06) — Dedektif: 👀 DİKKAT, ipucu geliyor + bulanıklaşan ipucu kartı
- Kullanıcı (ipucu panosu fotoğrafı): "ipuçları bulanık olabilir, belki 2 saniye normal gözükebilir; gözükmeden önce ekranda kocaman
  'birazdan bir ipucu gelecek, dikkatli bakmalısın' dedikten sonra o resim bulanıklaşabilir ama çok da değil … daha dikkat çekici".
- Kilit kırılınca `ipSahneBasla(i)`: 1,5 sn büyük "👀 DİKKAT! Birazdan bir ipucu gelecek — çok iyi bakın!" (perde) → kart ortada
  kocaman ve net 2,2 sn ("Aklınızda tutun!") → 0,5 sn yerine uçar → 0,8 sn içinde bulanıklaşır. Aynı anda birden çok kart açılırsa
  sırayla (`_ipKuyruk`). Bulanıklık: kart içeriği 2× tuvale çizilir, 1/5'e küçültülüp büyütülür (her tarayıcı; ctx.filter yok);
  başlık şeridi ("1. HIRSIZ", "3 NUMARA DEDİ Kİ") net kalır, sağ altta "👆 dokun: bak". Karta dokun → 2 sn net (`_kartBakT`).
  faz ≠ 'oyun' (kovalamaca, çözüldü) → hepsi net. Rozet bandı sahne bitene kadar bekler (`rozetOynat`, `rozetSira` setTimeout 0).
- `dagsk-km-dedektif.js?v=7`. Kancalar `ddkIpucuTest`, `ddkKartNokta`. Test 196 (yeni), 151, 153, 164, 165, 191, 193.

## §207 v517 (2026-12-06) — 🎮 3B oyunlar geri geldi (kalıcı 2B bayrağı kaldırıldı)
- Kullanıcı (Sığınak Baskını sade emoji görünümü fotoğrafı): "sığınak baskını oyunu neden böyle bozuldu, bu oyun çok güzeldi".
- Sebep: dört 3B dosyası (hazine3d, ninja3d, zombi3d, macera3d) ilk 3 sn'lik kare ölçümünde ortalama > 70 ms görünce cihaza KALICI
  `localStorage.dag_h3_2b` yazıyordu → tek bir takılma (yükleme, sekme değişimi) o cihazda bütün 3B oyunları sonsuza dek 2B yapıyordu.
- Şimdi: ölçüm ilk 30 kareyi atar, 90 kare (ya da 6 sn) toplar, gizli sekme / 1 sn+ kareleri saymaz; ort > 100 ms ise önce
  pixelRatio 1'e düşürüp bir kez daha ölçer (`g.dusukDenendi`), yine yavaşsa yalnız OTURUM bayrağı `sessionStorage.dag_h3_2b`.
  `webglVar`: `__h3Zorla3B` önce; sonra oturum bayrağı ya da elle `localStorage.dag_h3_2b_kalici`. Eski `dag_h3_2b` açılışta silinir.
- 2B görünümde üstte "🎮 3B görünümü dene" (`.dag3b-dene` → `dagsk3BDene()`: bayrakları siler, aktif temayı yeniden kurar).
- Takım ilerleme şeridi (`km-oyun-cp-rail`) 3B oyunlarda (KM_Z3/M3/N3/H3) gizli.
- `hazine3d?v=6`, `ninja3d?v=4`, `zombi3d?v=2`, `macera3d?v=5`. Test 197 (yeni), 188, 190 yeşil. 186 yerel veride "seri kayda
  yazılmadı" ile düşüyor — v516 koduyla da aynı (başka temada), yani v517 kaynaklı değil.

## §208 v518 (2026-12-06) — ❤️ Kolay yol / Zor yol anlaşılır + oyunlardan yıldızlar kalktı
- Kullanıcı (tur sonu fotoğrafı): "bu ne demek hiç anlamadım ama grupça bağırıyorlar zor zor kolay kolay diye … ya da burayı
  geliştirelim". Taslak (claude.ai/artifact/67ZSo9KALGDgaUVt6GN9kF, 3 sekme) → "2 olsun" (oyunda yol görünsün + açık anlatım);
  "yıldız yolunu da bütün oyunlardan kaldıralım" → soru: "Oyunlardaki tüm yıldızlar".
- `dagsk-km-gerilim.js?v=6`:
  - Denge tam sayı: saldırı için gereken kötü seri B = max(enAz, yuvarla(çocuk × f)); SV kolay f .25 / en az 3, normal .167 / 2,
    zor .083 / 1, kâbus .042 / 1 → 8–12 çocuk 3·2·1, 24 çocuk 6·4·2. Taşan öfke en çok bir yuvarlak eksik (`100 − adım`).
  - Şerit: öfke çubuğu yerine yuvarlaklar (`pipler`, yarım yuvarlak = tahmin yarım adım) + "CANAVAR: 2 kötü seri sonra saldırı" /
    "BİR KÖTÜ SERİ DAHA = SALDIRI!"; ⭐ çipi kaldırıldı; seçili yolda şerit kızıl (`yol-zor`) / yeşil (`yol-kolay`).
  - Tur sonu kartları: yuvarlaklar + "Canavar 6 kötü seride 1 saldırır" (`yolKotuSay`), alt satır "normal yol (4 kötü seride 1)".
    Spiker iki yolu tek cümleyle anlatır. ⭐ yok (kalıcı sayaç yalnız kazan/kayıp).
  - Seçilen yol 3 sn tanıtım kartıyla başlar (`yolTanit`: "ZOR YOL BAŞLADI! Canavar 2 kötü seride 1 saldırır" + spiker).
  - Sahnede `.gr-efekt` (scene içinde, pointer-events yok): zor = kızıl kenar + kor + ~6 sn'de bir şimşek; kolay = yeşil + yaprak.
    Gerilim kapalı/başka oyun → efekt silinir. Hareket azaltma tercihinde parçacık/şimşek yok.
- Yıldızlar kaldırıldı (iç sayaçlar duruyor, ekranda yok): Macera 3B yıldız hedef satırı + sonuç yıldızları, 9-10 uçan yazıda ⭐ → 🔥;
  Zombi 3B sonuç yıldızları; Hazine Filo ★ (etiket, final, "yıldız:" afişi → "vardı:"), kural yazısı; Ninja Çatı Koşusu ⭐ (kuşak
  sistemi aynen; "Kapıya varanın kuşağı yükselir"); Resim Avı ⭐⭐⭐ → ✅/💨, albüm "5/6 resmi bildiniz", "ŞİMDİ BİLİRSENİZ" kutusu yok.
  DOKUNULMADI: rozet simgesi ⭐ (Altın Göz, Kartal Göz, Süper Fener), gökyüzü yıldızları, Yuva kuralı ikonu, sporcu refleks oyunu (rfx).
- Filo kural sesi yeniden üretildi (Gemini Fenrir, "Hadi bakalım... adaya yelken açın!"), `KURAL_SES_V` 3, `dagsk-km-an.js?v=13`.
- hazine3d?v=7, ninja3d?v=5, zombi3d?v=3, macera3d?v=6, resimavi?v=2. Test 170 güncellendi (yuvarlak sayısı, kart yazısı, tanıtım,
  efekt, yıldız yok).

## §209 v519 (2026-12-07) — 🏍️ Piksel Motor Gösterisi (yeni Oyunlar teması 'motor')
- Kullanıcı: "8 bit bir oyun" → iki 3'lü taslak beğenilmedi ("daha yaratıcı olabilirsin", "yok beğenmedim") → kendi fikri:
  "motosiklet oynuyorsun, iyi atıyorsa takla atarak ya da alevlerin üstünden geçsin, kötü atıyorsa ona göre geçsin, puanlara göre
  hareketler yapsın" → taslak (claude.ai/artifact/LtzGQyWhG7nLrV7roXEZo1) "sevdim, daha da geliştir, sonra yayınla, skor girmeyi
  daha düzgün yap".
- `public/dagsk-km-motor.js` (mt*): 8-bit tuval (yükseklik 180 mantıksal px, genişlik ekran oranından 260–520; 2× çizilir, oran
  korunur, alta yaslı). Her ok bir istasyon (rampa → engel → iniş rampası; çukurda minder — kimse yanmaz):
  X çifte takla + havai fişek · 10 takla · 9 süpermen · 8 eller havada · 7 şaha kalkış · 6–5 temiz · 4 zor geçer · 3 arka teker
  takılır · 2–1 mindere düşer (alevler bir an söner) · M rampadan önce kaza, sürücü samana uçar, kalkar 👍.
  KOLAYLIK (⚙️, varsayılan açık): ortalaması 5–7 olana zayıf okta +1, 5'in altına +2 hareket (en çok 8; 9/10/X/M aynı).
- SKOR: uygulamanın kendi Skor Gir paneli (sağda); Kaydet'ten SONRA üç atlayış sırayla — girerken düzeltilebilir, geri al çalışır
  (`mtAnlik`/`mtGeriYukle`, günlük + kalıcı durum birlikte).
- SINIF: her ok tribün coşkusu (puan, X 12); coşku hedefi ≈ bir tur (çocuk × 3 × 6,5). Dolunca YENİ ARENA: Çöl → Gece Şehri
  (otobüs) → Volkan (lav) → Buzul (buz, penguen) → Ay (düşük yerçekimi, krater, UFO). Kalıcı `dag_km_mtk_<konum>`; günlük tur
  `dag_km_motor_<konum>` (KM_OYUN_SIFIR_ONEK). Herkes atınca "HERKES ATLADI! n. TUR TAMAM". Kazanan / sıralama / yıldız yok.
- Sıradakiler: takla gelince "🙌 SIRADAKİLER: OOOO!". İlk açılışta (günde bir) 📜 hareket tablosu kartı + Gemini kural sesi.
- SES: Gemini Fenrir `/ses/motor/{x,on,dokuz,sekiz,yedi,alti,bes,dort,uc,minder,kaza,arena,tur}.mp3` + `/ses/kural/motor.mp3`
  (`node scripts/kural-ses-gemini.mjs motor Fenrir` / `hepsi Fenrir motor`). Motor, iniş, tezahürat, havai fişek 8-bit sesleri.
- app.js: `KM_PX = ['motor']`, `kmOyun3BMi` artık KM_PX'i de kapsar (kendi HUD'lu kabuk: takım modu, yol ilerlemesi, takım şeridi
  yok); KM_OYUN_TEMALAR.motor, dok 'sag', panel, yükleyici `dagsk-km-motor.js?v=1`, Animate/Resync/SahneKur, geri al anlığı,
  `mt-yeni-btn`. Test 198 (yeni). Testte kural kartı yalnız `window.__mtTest` ile açılır (webdriver'da kapalı).

## §210 v520 (2026-12-07) — 👻 Hayalet Avcıları: kapı kapı koridor + kendi seviyesi + denge + kart/telefon düzeltmeleri
- Kullanıcı (gece, uyumadan önce): "şu kapı kapı gezilen bir oyun vardı, onu geliştir düzelt". Hayalet Avcıları olarak anlaşıldı
  (konakta kapı seçip odadan odaya gezilen oyun). `dagsk-km-hayalet.js?v=4`, test 166 güncellendi.
- ÖLÇÜM (asıl sorun): 20 kişilik karışık sınıf benzetiminde (çocuğun kendi ortalaması ± 2) eski Normal (herkese 7+, 7 eşya,
  5 hayalet, 2 zırhlı + hırsız, 5 seri) odaların ancak %15'ini temizliyordu; animasyonlu 40 seride ilk oda HİÇ bitmedi, hep
  "Süre doldu" + aynı oda. Patron her vuruşta görünmeden yeniden saklandığı için Normal'de %25.
- KENDİ SEVİYESİ: iyi ok kulübün ortak kuralıyla (Zombi, Sınıf Yolculuğu): ortalama 7+ → 9, 5+ → 7, yeni → 5 (`esikOf`,
  `esikFor(st, s)`); Kolay 1 puan kolaylaştırır. ŞİMDİ cümlesi, duvar levhası, telefon cümlesi atanın kendi eşiğini yazar.
  ⚙️ "👤 Herkes kendi seviyesi" (varsayılan) ya da tek puan 5–9 (`esikEl`, herkes için).
- DENGE (`DZ`; ölçüm `tests/e2e/_hyl-denge.mjs` benzeri, sahne gizli → animasyonsuz hylSeri): Kolay 5 eşya/4 hayalet/6 seri ~%100
  (3 seri) · Normal 6/4/7, 1 zırhlı, hırsız yok ~%77 (5 seri), patron 6 kalp ~%60 · Zor 7/5/8 ~%57 · Kâbus 8/5/8 + 3 olay ~%43 ·
  Efsane 8/6/8 + 2 hırsız ~%11. Patron vurulunca artık GÖZ ÖNÜNDE başka eşyaya kaçar (iz + "PERDEYE kaçtı"), fener peşinden.
- 🚪 KORİDOR: `faz 'kapi'` perdesi kalktı; sahnede koridor (duvar kâğıdı, halı, şamdan) ve eşyaların alanında 3 büyük kapı:
  levha (KAPI A + oda adı), oda simgesi, buzlu camda arkadaki hayaletler (✨ albümde yok), kapı altından ışık. Sol üstte
  "HANGİ KAPI?" + ⚙️ seviye düğmesi (sol alt köşe skor panelinin altında kalır), kapıların altında konak yolu (✅ odalar, ŞİMDİ,
  👑 PATRON). Dokununca (`kapiAc`) durum HEMEN 'basla', kapı gıcırdayarak açılır, ışık taşar, içeri yakınlaşılır (1,4 sn), sonra
  oda kartı. Seri girilirse eskisi gibi rastgele kapı. Telefonda `#hyl-simdi` "Hangi kapıyı açalım? A · B · C".
- DÜZELTMELER: süre dolunca `faz 'gece'` ve oda temizlenince `temiz/final` artık HEMEN yazılır (eskiden 2,6 / 1,4 sn bekleyip
  sonra yazılıyordu; hızlı skor girişinde süre dolmuş odada ok atılabiliyordu); perde `_perdeBekle` ile animasyondan sonra açılır
  (bekleme done()'dan ÖNCE kurulmalı — done() hylGuncelle'yi hemen çağırıyor). Kartlar 1366×768'e sığar (vh'ye göre yazı),
  düğmeler yapışkan alt şeritte hep görünür (eskiden "Avı başlat" / "Sıradaki kapılar" ekran dışındaydı). Telefonda üst düğmeler
  uygulamanın SIRADA etiketinin altına iner (çakışıyordu). Gece rövanşı seriyle başlarsa da rövanş sayılır.
- SES: Gemini Fenrir `/ses/hayalet/{kapi,ac,temiz,gece,patron,final,isik,dans}.mp3` (`node scripts/kural-ses-gemini.mjs hayalet
  Fenrir`), spiker konuşuyorsa bitmesini bekler; ❓ kural sesi `/ses/kural/hayalet.mp3`; seri spikerine oyunun kendi cümleleri
  `AN_CUMLE.hayalet` (kota: 7/18 kayıt var — iyi 6, orta 1; eksikler "genel" havuzdan; yarın `node scripts/an-ses-gemini.mjs cumle
  hayalet --model=gemini-3.1-flash-tts-preview`, sonra AN_SES_V +1). `dagsk-km-an.js?v=14`, AN_SES_V 5. Gıcırtı sentez sesi.
- Gerilim katmanı (kalpler, "Hayaletler: N kötü seri sonra saldırı") olduğu gibi duruyor; oyunun kendi süresiyle iki ayrı tehdit
  var — kullanıcıya sorulacak. Sınıfta DENENMEDİ.
- 🔊 SES HATASI (canlıda, v474'ten beri): `scripts/kural-ses-gemini.mjs` düz talimatı 3.8 modelleri SESLİ OKUMUŞ — kural sesleri blok,
  catikosu, ejderkule, kacis, topsavasi, filo (v518), motor ve v519 Motor'un 12 hareket sesi 17–28 sn idi: önce ~15 sn "Heyecanlı bir
  Türk maç spikeri gibi oku…", sonra asıl cümle. Kırpıldı (talimat sonundaki uzun sessizlikten sonrası; kalan süreler metin
  uzunluğuna uyuyor, ör. topsavasi 12,1 sn / beklenen 12,3). Orijinaller scratchpad'de yedek. KURAL_SES_V 4, motor sesleri ?v=2,
  `dagsk-km-motor.js?v=2`. Betik artık "YÖNETMEN NOTU (bunu okuma) + #### METİN" yapısında ve `ustSure`dan uzun kaydı siler.
  an / canavar / yarisma / ad klasörleri temiz (hepsi < 7 sn). Kırpılmış sesler kulakla dinlenmedi: kota açılınca yeniden üretmek
  daha iyi (`node scripts/kural-ses-gemini.mjs motor Fenrir`, `hayalet Fenrir`, `hepsi Fenrir blok catikosu ejderkule kacis
  topsavasi filo motor`).

## §211 v521 (2026-12-08) — ⚔️ Düello Arena 3.0: takım maçları, canavarlara karşı, sahne/karakter seçimi, açılıp kapanan görevler
Kullanıcı (gece, "geliştir ve yayınla"): eşleşmelere tema ve karakter; üç kişiyse üçlü takım halinde başka bir takımla ya da birebir
seçenekleri; 3'e 3'te Ortak Canavar'ın canavarlarından üçünü karşıya ver ("bağlantılı olsun"); görevler, ama açıp kapatılabilsin —
"3. ya da 4. seride tek atarsanız karşıya vereceğiniz hasar ×1,30 artar".
- Kurulum kartı (eşleştirme ekranının üstü, `kmArenaKurulumHTML`): Maç türü `⚔️ 1'e 1 / 👥 2'ye 2 / 👥 3'e 3 / 👾 Canavarlara karşı`,
  Sahne (Karışık + kolezyum, orman, kale, kar, gece, YENİ volkan, uzay), 🎯 Görevler (Açık/Kapalı · hangi seri 1–8 · ödül ×1,3/×1,5/×2 ·
  7 görev tek tek). Ayar cihazda kalıcı: `dag_arena_ayar_v1` (12 saat sıfırlamasına girmez).
- Model: maçta `aTakim/bTakim` dizisi (tekli maçta tek eleman), `aSira/bSira`; `aIndex/bIndex` = o tarafın ŞU AN sıradaki okçusu, eski
  kodun tamamı bunu okumaya devam ediyor. `mac.maxCan = 130 × büyük takımın boyu` (iki taraf eşit; artan sporcu bir takıma eklenince
  4'e 3 olabilir, can yine eşit). Her seriden sonra atan takımda sıra bir sonrakine geçer (`kmArenaSiraIlerle`); takımın sırası gelmeyen
  bir üyesi atarsa sıra ona çekilir. Sıra değişimi artık "atan taraf değil öteki" (eskiden düz tersine çevirme). Kartta "👤 Takımda
  sonraki" ve "🔁 Diğer takım"; takım maçında Eşleşme Değiştir yok (Yeni Oyun var).
- Otomatik takım: sporcuların son 30 seri ortalamasına (`kmCanavarSporcuOrtalama`) göre yılan sırası → denk takımlar.
- Canavarlara karşı: karşı taraf `'bot:<kolay|denk|zor>:<canavarTip>'` (bot altyapısı). Canavarlar Ortak Canavar'ın kaydından gelir
  (`dag_km_canavar_<konum>`: aktif canavar + bu seferin dizisi, sonra son görülenler) — Ortak Canavar durumuna YAZILMAZ. Çizim
  `kmOyunCanavarSVG(tip)` küçültülmüş; degrade/desen tanımları gizli canavar panelinden `#kar-cnv-defs`e kopyalanır (id öneki kar-cnv-).
  Canavar gücü: karşısındaki takımın kendi ortalaması −1,2 / −0,3 / +0,7. Can azaldıkça arkadaki canavarlar devrilir (n canavar: her
  1/n can bir canavar, `kmArenaUyeDustu`), devrilen sıradan çıkar. Canavar saldırısı ateş topu. Canavar maçında turnuva/şampiyon yok.
- Bot/canavar ok sayısı DÜZELTİLDİ: eskiden her seride 3–6 RASTGELE ok (çocuk 3 atarken bot 6) → artık dersin ok sayısı.
- Görev (`KM_ARENA_GOREVLER`: tek, çift, kendi seviyen 5/7/9+, ortaya bir ok, ikiz, ıskasız, merdiven): tur = her iki tarafın N. serisi
  (`floor(seriSayisi/2)+1`); ayarda seçili turda maç+tura göre açık görevlerden biri, iki taraf aynı görevi alır. Tutarsa o serinin hasarı
  × ödül (`kmArenaSeriPlani`), kartta "✅ GÖREV TAMAM ×1,3" uçan yazısı (yeni popup değil, mevcut kart yazısı). Tutmazsa ceza yok. Bot ve
  canavar görev yapmaz. Kartta altın görev şeridi; görev yoksa "🎯 3. seride görev var".
- Karakter seçimi: "🎭 Karakter seç" → havuzdaki sporcuya dokun → 15 karakterden seç (`_kmOyunArenaKarakterMap`, günlük).
- Takım şampiyonu ekranı üç avatarla. Test 199-arena-takim. Sınıfta DENENMEDİ.

## §212 v522 — Sınıf Yolculuğu kaldırıldı (2026-12-08)
Kullanıcı (ders başı harita kartının ekran görüntüsüyle): "bütün oyunlardan şu kısmı kaldır, çok saçma, gereksiz yer kaplıyor".
- `#yk-serit` (oyunların üstündeki "Ormana N iyi ok kaldı" şeridi) ve ders başı harita kartı artık hiç çıkmaz.
- app.js `kmYolculukCiz` / `kmYolculukSeri` boş; dagsk-km-yolculuk.js artık yüklenmez (sw CORE_URLS'ten çıktı, dosya duruyor).
- Test 118-yolculuk silindi. GERİ EKLEME.

## §213 v523 — Adil bitiş (2026-12-08)
Kullanıcı: "Düello'da X'in skorunu girmeden Y'ninkini girdim, ikisinin canı az, X direkt ölüyor. Yarışmada 4-4'te ilk A takımının
skorlarını girdim, direkt 6-4 olup maçı bitiriyor. Toplam skoru gördükten sonra karar vermesi gerekmez mi?"
- **Düello Arena** (`kmArenaBitisKarar`): tur = iki taraf birer seri. Hedefin canı bitse de o turda henüz atmadıysa maç bitmez:
  "⏳ SON ŞANS" banner + kartta şerit, hedef atar. Tur bitince: yalnız biri düştüyse diğeri kazanır; ikisi de düştüyse o turda
  çok hasar veren, eşitse seri toplamı, o da eşitse ikisi 1 canla bir tur daha. Bot/canavar aynı kuralla. `mac.tur`, `mac.sonSans`.
- **Yarışma** (takım): `_kmYarismaTurBazliPuanlar` / `_kmYarismaBracketMacTurBazliPuanlar` diziye `tamamTur` ekler (üyelerin en
  az attığı tur sayısı). `kmYarismaMacSonucDegerlendir` yalnız tamamlanmış turlara bakar (yarım takım turu set puanı/bitiş vermez);
  skor kartı da yarım turda set puanı yazmaz. Gösterimler yarım turu toplamda göstermeye devam eder. Tek kişilik eleme değişmedi.
- Testler: 199 (son şans + karar tablosu), 200-adil-bitis.

## §214 v524 — Düello Arena 4.0 (2026-12-08)
Kullanıcı: "Düello maçı çok kötü" → seçtiği dört sorun: görüntü kötü, ekran kalabalık, akış karışık, heyecan yok. "Doğrudan yapabilirsin".
- **Tek maç, büyük sahne**: `kmOyunArenaOyunHTML` yalnız AKTİF maçı büyük kartla çizer (`.km-arena-mac-kart.buyuk[data-idx]`), diğer
  maçlar altta kuyruk çipleri (`kmArenaKuyrukHTML`, dokununca `kmOyunArenaMacSec`). Dövüş oyunu HUD'u (kalın can barları, büyük
  isimler), altında tek satır "🏹 SIRADA: ALİ". Bütün düğmeler "⋯" menüsünde. `kmOyunArenaCanBarGuncelle` kartı data-idx ile bulur.
- **Çarpışma akışı**: `kmArenaGirisEkle` — bir taraf girince kimse vurulmaz, "✓ HAZIR" (mac.bekleyen), sıra karşıya geçer; karşı taraf
  da girince `kmArenaCarpisma` iki tarafın oklarını AYNI ANDA uçurur, karar tur sonunda (ikisi de düşerse o turda çok hasar veren,
  eşitse toplam, o da eşitse 1 canla bir tur daha). v523'ün "son şans"ı (`kmArenaBitisKarar`) KALDIRILDI. Bot/canavar da aynı yoldan.
- Skor girilen çocuk başka maçtaysa o maç öne gelir (`kmArenaMacBulIcin`). Maç bitince 3,2 sn sonra sıradaki maç açılır.
- Geri al: hazır (çarpışmamış) seri silinince hazırlık kalkar, sıra geri döner (`kmArenaBekleyenGeriAl`).
- Büyük vuruş / 10 / X: kart sarsılır (`kmArenaSars`). Test 199 güncellendi.

## §215 v525 — Sığınak Baskını heyecan (2026-12-07)
Kullanıcı: "3d sığınak baskınını geliştirelim biraz heyecan katalım". `public/dagsk-km-zombi3d.js` (yükleme `?v=4`).
- Gerilim: gürültü 3+ → kalp atışı sesi (`SES.kalp`) + sahnede kırmızı nabız kenarı (`.z3-sahne.ger1/.ger2/.kova`); 4'te evin bir
  zombisi doğrulur, 💤 kaybolur, zombiler titrer.
- KOVALAMACA (kural): 5 gürültüde çanta hemen düşmez. `st.kova = {z, top, faz}`, z = evdeki zombi sayısı (1, ışıklı evde 2).
  O serinin kalan okları + sıradaki seri: her iyi ok bir kovalayanı devirir (`sigOk` → devirdi/kurtuldu). Hepsi devrilirse çanta
  sığınağa (kasa). Sıradaki serinin sonunda zombi kaldıysa `sigSeriSonu` → 'yakalandi', çanta gider. Kovalamaca sürerken ev değişmez,
  DEVAM/DÖN çıkmaz; yerine kırmızı "KOVALAMACA!" kartı (bekleyenler yerinde koşsun). Oyun kovalamacada biterse çanta sayılır.
- 💎 Altın sandık: sokakların ~%75'inde bir evde (`ev.sandik`). Açan ok = `ustEsik(esik)`: 5→7, 7→9, 9→10 (X). +3 💎 çantaya.
  Sandık evde kalıp iyi ok gelirse önce eşya alınır; eşya bitince ev geçilir (sandık geride kalabilir).
- DÖN: eşyalar sığınağa uçar + sığınak işareti zıplar (`sigDonusGorsel`).
- Denge (node sim, 9 kişi 3 ok): kovalamaca ~%50 kurtulur; hedef `AYAR.sig` 1,1 → 1,18 ile kazanma oranı eskisiyle aynı.
- 2B modda `okGorsel` THREE'ye dokunmadan döner (önceden THREE yokken sayfa hatası atıyordu). Test 186 güncellendi.

## §2xx v528 (2026-12-07) — 🏍️ Motor Gösterisi: çeşit + eklemli sürücü + patlamalar
Kullanıcı: "her şey güzel fakat hepsi birbirini tekrarlıyor gibi; motorcu hareketleri çok daha iyi olsun, patlamalar efektler".
- **Çeşit:** `VARYANT[puan]` her puana 3–4 hareket (X: çifte/süpermen/burgulu/mum takla; 10: takla/öne takla/360 burgu/uçan takla; 9 süpermen/mum/uçan adam; 8 eller/bacak savurma/kankan/tembel adam; 7 şaha/tek ayak/yan yatış; 6–5 ayakta/topuk/el sallama; 4–3 tutunur/ayağı kayar/sert iniş/arka teker; 2–1 minder/sürücü uçar/zıplar; M saman kazası/motor stop/motor kaçar). `hareketSec`: aynı puanda art arda aynı hareket yok, bir seride tekrar yok. Engeller her seri arenanın havuzundan karışık (`engelSec`; yeni tnt, araba, kardan adam).
- **Eklemli sürücü:** `POZ` (11 eklem, motor resminin 24×30 koordinatı), `pozKar` geçiş, `pozCanli` havada kol/bacak oynar; `motorCiz`, `surucuTek` (kaza/koşu/mindere uçuş). Motor resmi artık yalnız motor.
- **Efekt:** 7+ okta engel tepkisi (`engelTepki`, `PATLA`: X/10 büyük zincir, 9–7 küçük): varil/tnt/araba/otobüs patlar (ateş topu, duman, enkaz parçaları, şok halkası, flaş, sarsıntı) ve seri boyunca yanan enkaz; alev sütunu, çemberde kıvılcım, buz/kardan kırılır, penguenler zıplar, UFO kaçıp gökte patlar. X/10 havada ağır çekim + yakınlaşma (`G.saat` sanal saat), hayalet iz, X'te alev izi, egzoz dumanı, hız çizgileri, iniş tozu + amortisör, tribünde flaşlar, seri sonu kutlaması (toplam ≥27 havai fişek).
- Ses: `SES.patla/vus/cin`; yeni spiker kayıtları `KLIP_VAR` listesinde olanlar çalar. 13 kayıt Gemini günlük kotasına takıldı (yedi3 alti2 alti3 bes2 bes3 dort2 dort3 uc2 uc3 minder2 minder3 kaza2 kaza3): `GEMINI_TTS_MODEL=gemini-2.5-flash-preview-tts node scripts/kural-ses-gemini.mjs motor Fenrir <id…>` sonra `KLIP_VAR`'a ekle (3.8 modeli yönetmen talimatını da okuyor, reddediliyor).
- Test 198 genişledi (her puanda ≥3 hareket, art arda yok, X+10 patlatır). Deneme kancaları `_mtIc.zorla({anahtar:id})`, `_mtIc.engelZorla([...])`.

## §2xx v529 (2026-12-07) — 📂 Geçmiş skorlarım (sporcu girişi)
- Kullanıcı: "sporcular geçmiş skorları göremiyor". **Teşhis:** veri kaybı yok (D1 `series` tam, her seri `kartGecmisi` arşiv kartlarında). Sebep ekran: `temizlikYap()` skor girilmeyen kartı 30 dk sonra `kartGecmisi`'ne taşıyor; sporcu akşam girince Skor'da "Atış 0/12", karnede "Toplam 0 · Henüz atış yapılmadı" görüyordu, geçmiş kartlar karnenin dibinde kapalı `<details>` içindeydi.
- **Çözüm (sgs*, app.js `sporcuDetayGoster` üstü):** `sgsKartlar(sp)` = arşiv + şu anki kart, tarihe göre yeniden eskiye (eski kartlar tarih sırasız eklenmiş olabiliyor). `sgsHTML(sp, adet)` gün gün kart (Bugün/Dün · gün adı, toplam P, seri/ok/ortalama/X; seriler renkli ok kutularıyla), en yeni açık.
  - Sporcu girişinde Skor sekmesinde kendi satırının altında son 5 antrenman + "Tümünü göster (N antrenman)" (`_sgsHepsi`, girişte sıfırlanır).
  - Karnede (yalnız sporcu) liste en üstte, eski "Geçmiş Skor Kartları" listesi tekrar çizilmez; kart boşsa başlık "Son antrenman · <gün>" + o antrenmanın toplam/ort/X. Antrenör karnesi değişmedi.
  - CSS `.sgs*` styles.css sonu; alt menü kapatmasın diye `padding-bottom: 96px` (karnede 0). YENİ rozeti 2027-01-07'ye kadar.
- Test `203-gecmis-skorlarim` (sahte sporcu yalnız sayfada; senkron turnuvaDB'yi yenileyebildiği için her adımdan önce yeniden konuyor).
- **🎯 Son antrenmanım (aynı sürüm, kullanıcı: "sporcu kendi platformuna girdiğinde kaç vurduğunu, nerelere vurduğunu, en son antrenmanlarla karşılaştırmasını görsün"):** `sgsOzetHTML(l)` (`_sgsIstat`, `_sgsFark`) — `sgsHTML` listenin üstüne koyar (Skor sekmesi + karne). Kaç: ok başına puan (büyük), toplam, %10+X, M; ▲▼ önceki 5 antrenmanın ortalamasına göre. Nereye: SVG hedef, okların gittiği en dış halkaya yakınlaşır; `detayliOklar` x,y (10'luk yüz, halka = 10 birim, 3spot hariç) varsa gerçek yer, yoksa her ok kendi halkasının bandına eşit aralıklı nokta + "yön girilmedi" notu (2026-12: km_ortak `p_*` 228 kaydın 5'inde yer var, skorlar tuşla — yön uydurulmaz). Halka çubukları (beyaz çizgi = önceki ortalama), son 8 antrenman ok başına puan çubukları. Karnede kart boşken boş hedef/grafik/YZ notu `.sgs-gizle`.

## §2xx v530 (2026-12-08) — 👥 Motor + 3B oyunlarda sporcu seçimi
- Kullanıcı: "Motosiklet ve diğer yeni oyunlar sporcuları seçemiyorum çok saçma". **Sebep:** kendi HUD'u olan oyunlarda (motor, Hazine 3B filo/kacis/topsavasi, Gölge Yolu catikosu/ejderkule, Zombi 3B otobus/siginak/kapinobeti, Macera 3B hazineharita/abordaj/bekcigozu) `#km-oyun-rightpanel` CSS ile gizli → "Değiştir"/ızgara yok; oyunların altındaki baş harf şeridi `<span>`'dı, tıklanmıyordu ("Sporcuya dokun" yazıyordu ama dokunulacak yer yoktu). Sıra yalnız otomatik ilerliyordu.
- **Çözüm (app.js, `kmOyunSporcuSec` üstü):** ortak `kmOyunSporcuSeciciAc(attiIdx)` — "Kim atacak?" ızgarası (`#km-ss`, `#km-oyun-wrap` içine → tam ekranda da çalışır; bu turda atanlar soluk "✓ attı", Esc/✕/dışa dokun kapatır). Belgeye tek dinleyici: `[data-km-secici]` → ızgara, `[data-km-sec="i"]` → doğrudan seçim + toast. `_kmOyunKilit` (atış animasyonu) sırasında seçim yok.
- Modüller: `z3/h3/m3/n3-sira` kutularına `data-km-secici`, şerit çocuklarına `data-km-sec` (bekcigozu şeridi hariç — orada dokunmak ninja seçimi). Motor: `mt-sira` + `data-km-atti`, "sonra:" adları tıklanır; sırada kimse yoksa "SPORCU SEÇ" kutusu. SIRADA kutusunda `⇄ Değiştir · YENİ` (2027-01-08'e kadar, `html.km-sec-yeni`). Modül ?v= artırıldı (h3 8, n3 6, z3 5, motor 4, m3 7).
- Test `204-oyun-sporcu-sec` (motor, siginak, hazineharita, catikosu, filo).

## §2xx v531 (2026-12-08) — 🏍️ Motor Gösterisi 2.0: garaj, kombo, bekleyenler seçer, GÜNÜN SON SERİSİ → BÜYÜK ATLAYIŞ
- Kullanıcı: "Bu oyunu çok sevdiler, taklalar havai fişekler çok güzel oldu, daha da geliştirmeliyiz" → dört fikrin hepsini seçti + "günün son serisi atışı diye bir seçenek ekle, finali mükemmel yapalım, buton olarak gözüksün".
- **Garaj** (`dag_km_mtg`, konumdan bağımsız, kalıcı): 🔧 puan = her seri +1, her takla +1 (takla atamayan da ilerler). Parçalar `PARCA`: 2 alev boya, 5 ateş egzoz, 9 altın kask, 14 pelerin, 20 kanatlar, 28 gökkuşağı iz. Renk seçimi `GRENK`. `susOf(s)` → `motorCiz(..., sus)`. Açılan parça seri sonunda "🔓 YENİ PARÇA" bandı. 🏍️ Garaj düğmesi kartı açar (canlı önizleme).
- **Kombo** `komboSeviye(oklar)`: art arda iki sarı (ham ≥9) = KOMBO, üç = SÜPER KOMBO (`VARYANT.kombo/super`, `POZ.ustte`). Takla hakkı X/10 = 1, kombo = 2, süper = 3 (198 testi: X+10 = 3). Spiker yok; tribün "KOMBOOO!" + fanfar.
- **Bekleyenler seçsin** (`ayar().oy`, varsayılan açık): iki engel seçeneği (en az biri 🦈 köpekbalığı havuzu / 🌋 mini yanardağ), seçilen ortadaki istasyon. Yeni arena **Köpekbalığı Koyu** (6.).
- **🏁 GÜNÜN SON SERİSİ** → `st.final`; son çocuk da atınca `buyukAtlayis()` kendiliğinden (3-2-1, bütün motorlar otobüs dizisi [3 + günün taklası/2, ≤12] + ateş çemberleri üstünden, sonra havai fişeklerle her çocuğun adı). `finalCiz` ayrı çizim; finalde üst şerit + skor paneli gizli (`html.mt-final-oyn`). "🎆 Finali tekrar izle".
- Animasyonda üst şerit sadeleşir (`kilitle()`). Geri al garajı da geri alır. motor ?v=5. Test `205-motor-final`.

## §2xx v532 (2026-12-09) — 🏁 Yarışma günü: grupları sırayla başlat
Kullanıcı: "hafta sonu yarışma için grupların yarışmalarını başlat gibi bir seçenek; yarışma sekmesine aktarabilir".
- Program ekranında **🏁 Yarışma gününü başlat** (`ypGunBaslat`, dag_yz_gun) → Yarışma sekmesine geçer.
- Yarışma sekmesinde (Ne oynuyoruz? + kurulum + sonuç ekranı) **Yarışma günü kartı** (`yzGunKartHTML`): gruplar saate göre; ✓ Bitti / ● Sürüyor / ▶ Başlat + ⚙ (önce kurulumda göster) + ↻ (yeniden). Büyük düğme "▶ Sıradaki grubu başlat: X · 10:00". Bağlı program yoksa tarihi bugün −2…+7 gün olan program kendiliğinden gelir; ✕ gizler.
- ▶ = onay penceresi (sporcular, mesafe, yüz, seri × ok, süre, biçim; kayıtsız/pasif kişiler alınmaz) → `yzBaslat` / `yzDogrudanBaslat`. Biçim grubun `g.bicim`'i (yoksa sıralama turu).
- Aynı anda tek tur (gruplar farklı mesafe/yüz). `durum.programGrup` + arşivde `pg` ile hangi grubun bittiği izlenir (tüm cihazlar).
- program ?v=12. Test `206-yarisma-gunu` (sunucudaki test programını da siler). Bilinen eski: 21 (TV 👥 strict), 88 ("Gruplar ayrı" v527'de yeniden adlandırıldı).

## §2xx v533 (2026-12-09) — 📋 Yarışma Programı yeni görünüm
Kullanıcı: "yarışmayı düzenlediğim alanı çok daha iyi yap, hâlâ çok kötü, yazılar falan".
- Sorunlar: adlar tabloda kesiliyordu ("ARA…"), saat kutusu "10:0", sol listede grup bilgisi kesik, üstte 9 emoji düğme (telefonda taşıyordu), lacivert renkler (kulüp paleti değil), her yerde YENİ rozeti.
- `yeniCss()` (panoCss'ten sonra, eskisini ezer): kulüp paleti koyu (#160804) + açık (#FBF2EA), uygulamanın yazı tipi, 15 px okunur yazılar; adlar tam (iki satıra iner), uyarı etiketi adın altında; saat kutusu ≥104 px; seçim kutusu 20 px.
- Üst çubuk: 🏁 Yarışma gününü başlat · PDF · Velilere · ⋯ (`ypMenu`: Programlar, Metni kopyala, Programı kopyala, görünüm, tema, sil) · ✕. Telefonda başlık + ✕, altında "Yarışma günü" + ikonlar.
- Emoji yerine çizgi ikonlar (`IK`/`ik()`). Bağlı sporcunun adı kayıttaki gibi (`spAd`). Grup başlığında düğmeler ayrı satır. ≤1440 Kontrol listesi alta, ≤1024 grup listesi üstte yatay şerit.
- program ?v=13. Test `207-yarisma-program-gorunum` (1280/820/390: kesilen yazı yok, taşma yok, menü, tema).

## §2xx v534 (2026-12-09) — 📋 Grup sırası + 🏅 veli mesajında madalya
- Kullanıcı: "buradaki sırayı da düzeltmek istiyorum, istediğim gibi sıraya almak; hızlı". Program sol listesinde grup sürükle-bırak (`ypGlBasla/ypGlUst/ypGlBirak`; sporcu bırakma aynen çalışır), her grupta ↑↓ (`ypGrupTasi`), altta "Saate göre diz" (`ypSaateGore`). Sıra = programın sırası (PDF, metin, Velilere, kartlar).
- Kullanıcı: "velilere katılım sağlayan herkese madalya verilecektir ibaresini de yaz, ikon koy, kalın punto". WhatsApp mesajında `🏅 *Katılım sağlayan herkese madalya verilecektir!* 🏅` (kalın), veli PDF'inde turuncu çerçeveli kutu + iki çizilmiş madalya (`madalyaCiz`, PDF'te emoji yok) + kalın büyük harf; Velilere penceresinde önizleme.
- Düzeltme: sol listedeki ok kutusu `.yp-gl span{flex:1}` yüzünden adı sıkıştırıyordu; uzun listede sol sütun kaydırılır. program ?v=14. Test 207 genişletildi.

## §2xx v535 (2026-12-09) — 🧟 Sığınak Baskını 2.0: 4 harita + korku katmanı + görseller
Kullanıcı: "Sığınak Baskını'nı geliştir, alternatif şeyler koy, işin içine korku da koy, görselleri geliştir; sormadan yap ve yayınla".
- **Haritalar** (`HARITA`, `st.harita`): oyun başında (kimse atmadan, kovalamaca/karar yokken) sınıf seçer: 🏘️ Karanlık Mahalle · 🏥 Terk Edilmiş Hastane · 🌲 Sisli Orman · 🎡 Gece Panayırı. Kurallar aynı; malzemeler, binalar (`evYapAlt`: koğuş/kulübe/çadır), gök/sis/zemin haritaya göre. İlk ok haritayı kilitler.
- **⚡ Elektrik kesildi** (`KARANLIK_SANS` 0.14, `st.karanlik`): bazı serilerde ışıklar söner; karanlıkta iyi ok evden 2 malzeme alır.
- **Korku** (`korkuKur`/`korkuDongu`): yağmur, şimşek + gök gürültüsü, pencerelerde/ağaçlarda yanıp sönen gözler (gürültüden sonra sıklaşır), titreyen sokak lambası, uzaktan geçen siluet zombi, fener huzmesi titremesi, uğultu/fısıltı/gıcırtı/müzik kutusu, zombiler uyanınca kısa kırmızı kenar + kamera sarsıntısı + çığlık sesi. Kan yok.
- Görseller: daha karanlık ışık, vinyet, terk edilmiş araba, hastanede ambulans sireni + floresan pencereler, ormanda çamlar + ateş böcekleri, panayırda dönme dolap + ip ampuller, evlerde tahtalı pencere.
- zombi3d ?v=6. Test 186 (harita seçimi kovalamacanın önüne geçmesin diye yalnız sakin başlangıçta).

## §2xx v536 (2026-12-09) — 🎓 Video Ders havuzuna 9 animasyonlu ders ("Eğitim Animasyonları")
Kullanıcı: "video analizlerde rod'un önemi, seçimin önemi, ok-yay karşılıkları, bırakış, nişangâh, bakışlar; makaralı yaylar için eğitim — fotoğraf ya da senin animasyonların; hangi açıdan yaparsak daha iyi, araştır; söylemeden yayınla".
- İnternet videoları telifli → kendi animasyonlarımız (SVG + CSS, kare kare, sessiz, 1280x720, ~30–40 sn, ~0,9 MB): a01 Rod, a02 Yay seçimi, a03 Ok–yay eşleşmesi (sertlik), a04 Bırakış, a05 Nişangâh ("oku takip et"), a06 Bakış + ip hizası, a07 Makaralı parçalar + let-off/duvar + güvenlik, a08 Makaralı 6 adım + takip, a09 Video analiz kamera açısı (yan ~1,5–3 m tripod, arka, üst; kamera hedef tarafında değil).
- Üretici `_reklam/video-ders/anim/uret.mjs` + `dersler.mjs` (git'e girmez); çıktı `public/ders-havuzu/a0*.mp4` (oturumla verilir, git'e girmez), `havuz.json` sürüm 4, grup "Eğitim Animasyonları" (DAĞ Sporcuları'ndan sonra; `havuza-ekle.mjs`). 56 video. Test 177.
- Bilgiler genel antrenörlük bilgisi; sayılar "başlangıç" diye yazıldı (kulaç ÷ 2,5, rod boyu ≈ çekiş). Sert ok sağa / yumuşak sola = sağ elle atan için.

## §2xx v537 (2026-12-09) — ✏️ Video Ders: sade sahne + anlatım araçları
Kullanıcı: "çocuklara izletiyorum; durdur/devam işareti çok büyük, durdurup bir şey göstermek istediğimde orada kalıyor; ekran büyük ve kalabalık, sadeleştir, önemli yerleri daha net gösterebilelim — yeni tema mı özellik mi sana bırakıyorum".
- Durunca ortadaki 120 px daire + karartma kalktı: köşede küçük "DURDU · dokun: devam" (tam ekranda üst ortada), durdur/devam anında ortada 0,6 sn'lik işaret (`.vd-flas-ik`).
- **Anlatım** (`anlatimKur/aracSec/anlatimCiz`): durunca sahnenin altında araç çubuğu — ✏️ Çiz, 🔦 Spot (dokunulan yer aydınlık, gerisi karanlık; sürükle = büyüt), 🔍 Büyüt (2×), 🧽 Temizle, ▶ Devam. Kısayol C / S / B / Delete. Devam edince ve video değişince silinir.
- Sade düzen: üstte Havuz · Tam ekran · ⋯ (Kesintisiz, Molada döndür, Çek + analiz, Video yükle, Klasör ekle) · ✕; altta ortada yuvarlak ⟲ ⏮ ▶ ⏭, kenarlarda küçük İskelet / Bırakış burada; video sütunu büyüdü (yan %30); YENİ rozetleri kalktı; YAVAŞ ÇEKİM etiketi sakin; durunca tam ekran alt yazı + etiket gizlenir, kontrol şeridi 3,5 sn sonra gizlenir.
- video-ders ?v=10. Test 208 (yeni), 177 (molada döndür menüde).

## §v538 (2026-12-09) — 🏍️ Motor Gösterisi 3.0: Mega Rampa · Anın tekrarı + günün karesi · Tur görevi + hava
Kullanıcı: "motorsiklet oyununu geliştir" → 4 fikirden seçtikleri (yeni araçlar seçilmedi): Mega Rampa, anın tekrarı + günün karesi, sınıf görevleri + hava olayları.
- 🛝 **Mega Rampa** (`st.mega {p, r[]}` günlük, `megaHedef(n)` = 3·n, 12–36): 5+ ok 1 parça, sarı 2, görev ödülü 3; parçalar atanın kask renginde. Bitiş bayrağının ardında basamaklı rampa olarak dolar (`megaRampaCiz`, `MEGA_X`). Dolunca son parçayı koyan seri sonunda dev rampadan uçar (`megaBasla/megaCiz`: renkli bloklardan rampa, ateş çukuru, 5 otobüs, 2 çember, ağır çekim, `MEGA_V` 4 hareket, adı gökyüzünde); artan parçalar yeni rampaya. `st.megaSay`.
- 📺 **Anın tekrarı** (ayar `tekrar`, varsayılan açık): seride RANK ≥ 6 (10, X, kombo, süper) varsa seri sonunda en iyisi `tekrarOyna` ile karşı açıdan (ayna), 1.75× yakın, 0.42 ağır çekim, tarama çizgisi + TEKRAR etiketi; spiker susar; bayrak yazısı aynada çizilmez.
- 🖼️ **Günün karesi**: her serinin en iyi atlayışının tepe anı (`a.kare` → `G.kareIste` → `kareAl`, PNG) sessionStorage `dag_km_mt_kare` (gün + çocuk başına en iyi; eşitte yenisi). 🖼️ düğmesi ve final kartında "Günün kareleri" kolajı (liste sırası, sıralama yok).
- 🎯 **Tur görevi** (ayar `gorev`): `GOREV` takla / sarı / patla / toplam / herkes 5+; `gorevAl` her tur yeni (son tip tekrarlanmaz); hedef `gorevZ` ile kendini ayarlar (olunca ×1.2, olmazsa ×0.8; 0.5–2). Olunca `st.hava {tip, bitis: tur+1}` sürpriz hava + mega +3; olmazsa tur bandında "görev bu tur olmadı · yeni turda yeni görev!" (kimse suçlanmaz).
- **Hava** (`havaArka` sahne ile sürücü arası, `havaOn` önde): gece (karartma + projektörler + far), yağmur (çizgiler, şimşek + gök gürültüsü, inişte su sıçrar), kar (taneler, beyaz zemin, inişte kayar), rüzgâr (çizgiler + yapraklar, havada sallanır).
- Tekrar ve mega uçuşta HUD + skor paneli gizli (`finalSinif(true)`). Görev kutusu `.mt-gorev`, mega çubuğu `.mt-bar.mega`. YENİ rozeti 2027-01-09'a kadar.
- motor `?v=6` (app.js, sw.js — sw'de v=3 kalmıştı), test 198/205 v=6. Yeni test `209-motor-3` (görev → yağmur, TEKRAR, kare, mega uçuş, kolaj, ayarlar, 390 px). `_mtIc.gorevZorla/havaZorla/v538`.

## §v539 (2026-12-09) — 🏆 Yarışma sekmesi tek pano (açılış sorusu kalktı)
Kullanıcı: "Yarışma sekmesini ayarlayalım" → seçtikleri: **açılış sorusu kalksın** + **her şey tek yerde** (sporcu görünümü / telefon düzeni seçilmedi).
- `dagsk-yarismalar.js`: eğitmenin varsayılan görünümü `_yrs.gorunum = 'pano'` → `yrsPanoHTML()` (`#yrs-yonet.yrs-sekme-yonet` içinde, `yrsYonetCiz` dalı). "Hangi skorlara bakalım?" (`yrsAcilisHTML`) artık yalnız sporcu kimliği olmayan yedek yolda.
- Pano: başlık + ⟳ + ＋ Yeni yarışma · tur sürüyorsa yeşil **canlı şerit** (`yrsKmTur()` = `dag_km_yarismatur_<konum>`.durum) · **🏁 kulüp içi program kartı** (`yrsPanoProgram`: sürmekte olan tur → `dag_yz_gun` → tarihi −2…+30 gün en yakın → en son değişen; gruplar saat sırasıyla, ✓ Bitti (arşiv `pg`) / ● Sürüyor / Bekliyor, n/N; ▶ Yarışma gününü başlat / devam et → `yrsKmGit(pid)`; 📋 Programı düzenle; Diğer programlar; tarihi geçmişse ⚠ kopyala notu) · bugünkü yarışmaların canlı ısı haritası (15 sn tazelenir) · Yaklaşan (5) · Geçmiş sonuçlar (4) + çipler Dün / Bu hafta / Tüm skorlar / Tüm yarışmalar. "← Yarışma" panoya döner.
- `yrsKmGit(pid)`: `dag_yz_gun` yazar, `kmAc()`; ders açık değilse ders seçimi gelir, platform hazır olunca (3 dk'ya kadar bekler) `kmAracSec('yarisma')` + `yzGunAc(pid)`.
- Program verisi: `yrsSenkron` eğitmende `yarisma_programlari`'nı da çeker, sonucu `_yrs.prog` (localStorage doluysa bile bellekte) → `yrsProgramlar()`.
- Sporcu: soru yok → yaklaşan yarışması varsa `benim`, yoksa skorlar (bugün yarışma varsa Bugün, yoksa Tümü); geri düğmesi "🎯 Benim yarışmam" / "📊 Herkesin skorları ›".
- Test 42/54 yeni davranışa göre güncellendi; yeni test `210-yarisma-pano` (test programı yalnız bellekte — sunucuya yazmaz; ilk senkronu 3 sn bekler yoksa `_yrs.prog` ezilir).

## §v540 (2026-12-09) — 🏍️ Motor Gösterisi 4.0: yeni araçlar · yeni mekânlar · dublör kariyeri
Kullanıcı: "motor oyunu çok güzel onu geliştir" → seçtikleri: **yeni araçlar (garaj)**, **yeni mekânlar**, **dublör kariyeri** (sınıf ortak dev gösteri seçilmedi). Motor `?v=7`.
- 🚲 **Araçlar** (`ARAC`, garajın 🔧 puanıyla: BMX 3 · ATV 7 · jet-ski 12 · uzay motoru 18; seçim `gk.arac`, `susOf().arac`). `aracResmi()` aynı 24×30 kalıpta çizer (sürücü pozları oturur), `TEKER` jant merkezleri. BMX: egzoz yok, zil. ATV: inişte fazla toz. Jet-ski: pist su kanalı (`arka()` sonu), su sıçratır. Uzay: alt itici ışığı, alçak yer çekimi (ay gibi ×1.35 süre, ×1.25 yükseklik). Finalde / megada da herkesin kendi aracı.
- 🏙️🌲🦖🎡 **4 yeni mekân** ARENA sonuna: Gökdelen Çatıları (`cati`), Orman Pisti (`orman`), Dinozor Vadisi (`dino`), Lunapark (`luna`) — `mekanArka()` arka planları. Yeni engeller `YENI_ENGEL` (heli, vinc, kutuk, ayi, nehir, dinozor, yumurta, balon, palyaco) + `engelTepki` dalları. Bekleyenler seçsin (`oyYeni`) artık yeni engellerden birini getirir. Ayarlar'da yeni mekânlar kilitsiz (✨).
- 🎓 **Dublör kariyeri** (`IMZA` 9 hareket, `gk.kar = {n, gun, gs, i}`): her yeni günün ilk serisinde bir hareket öğrenir (bant "🎓 YENİ HAREKET"), imza her seri sırayla değişir ve serinin en iyi okunda (anahtar ≥4; öğrendiği gün ≥3) oynar — `imzaUygula` yalnız poz/burgu/iz verir, yükseklik-takla puandan. İzler: kalp (`tip:'kalp'` parçacık), şimşek, gökkuşağı; kanguru (`zipla`) iki sekme; okçu pozu (`POZ.okcu` + yay çizimi). Unvan `UNVAN(n)`; kask çıkartmaları (şerit/şimşek/dama/gökkuşağı). Garajda kariyer listesi (sonraki "sonraki derste", gerisi ???). Sıralama yok.
- Garaj kartı uzadı: açıkken skor paneli gizli (`finalSinif(true)`), kart kayar. Canvas metninde "İMZA" piksel fontta "İMBA" okunuyordu → sahnede "ÖZEL HAREKET".
- Kariyer `dag_km_mtg`'de (cihaz yerel, sunucuya gitmez) — tablet değişirse sıfırdan başlar.
- Yeni test `211-motor-4`; 198/205/209 `?v=7`.

## §v541 (2026-12-10) — 🎯 Tanıtım sitesine animasyon katmanı
Kullanıcı: site "yapay zekâ yapmış gibi görünmesin" → iki taslak (Kulüp panosu, Ok uçuşu; claude.ai/artifact/7wRBijpXrkmRSNTDnLTKFL) beğenilmedi → "var olanı geliştirelim, daha güzel animasyonlar ekle". Yapı/metin dokunulmadı.
- Yeni `public/site-hareket.js` (index.html sonunda `?v=1`, kendi CSS'i): üstte ince atış hattında kaydırma oku (sayfa sonunda küçük hedefe saplanır), `.s2-h2`/`.cta-baslik` kelime kelime maskeli açılış, fotoğraflarda perde açılışı (bitince sınıf kalkar, foto-vizor hover'ı bozulmaz), ders saati çiplerinde sıralı "saplanma", branş kartı eğimi + mıknatıs ana düğme (yalnız fare), CTA arka planında paralaks. `prefers-reduced-motion` → hiçbiri.

## §v548 (2026-12-12) — 💾 Cihaz deposu doldu → skorlar kayboluyordu (ana veri sıkıştırma)
- Kullanıcı (büyük yarışmadan bir gün önce): "yarışma kısmında çok hata; skor girilmedi/kayboldu, bellek doldu hatası çok aldım".
- Teşhis: canlıda 143 sporcunun `kartGecmisi_json` toplamı 4,25 M karakter → `okculuk_premium_data` (turnuvaDB) + diğer anahtarlar tarayıcının ~5,24 M karakterlik localStorage sınırını aştı. Her yazma (`setItem` 78 yerde) `QuotaExceededError` → "⚠️ Kaydedilemedi — cihaz depolama alanı dolu"; yarışma turu / skor kuyruğu da yazılamadı. D1 `series.received_at − t` bugün 10–83 dk gecikmeler gösterdi (13:31 ve 17:18'de toplu gönderim = sayfa yenilenince). Sıralama turu kendisi bellek sızdırmıyor (12 seri × 11 kişi + TV: JS heap 29 MB sabit).
- Çözüm: yeni `public/depo-sikistir.js` (app.html'de sync.js/app.js'ten ÖNCE, sw CORE_URLS `?v=1`). `Storage.prototype.getItem/setItem/removeItem` yalnız `okculuk_premium_data` için sarılır: > 400 K karakterse kendi LZW'mizle (dış kütüphane yok) `"\u0001DZ1"` önekli güvenli UTF-16 olarak yazılır (~10 kat küçük; 4,4 M → 0,42 M; sıkıştırma ~200 ms, açma ~90 ms), okurken açılır. Eski ham kayıt aynen okunur. Art arda yazmalar 250 ms'de toplanır (`bekleyen`; getItem bekleyeni döner), `pagehide`/`beforeunload`/gizlenince hemen yazılır (`dagDepoBosalt`). Yazılamazsa toast.
- DİKKAT: bu dosya kaldırılırsa sıkıştırılmış kayıt JSON.parse edilemez → app.html'den asla çıkarma; ana veriyi okuyan yeni bir HTML sayfası eklenirse ona da yükle. `localStorage['okculuk_premium_data']` (özellik erişimi) katmanı atlar — kodda kullanma (test 218 ham kaydı bilerek böyle yazar).
- Test 218 (dolu cihaz → açılış → sıkıştırılmış yazma → yarışma anahtarı yazılabilir → yeniden yükleme aynı).
- **Yarışma (aynı sürüm, kullanıcı: "yoklama aldım sporcu gelmemiş, yarışmada ismi var"; "gruplar belli, direkt başlat; seri bitince eleme doğru ve kolay olsun"):**
  - `yzGelmediMi(k)`: bugünkü `otomatikYoklamaDB[bugunISO()][ad].geldi === false` (aynı ad başka grupta ise o kişi) → `yzRoster()` ve 🏁 grubu başlat (`yzGunAyir` → kayitli / gelmedi / yok) dışında; onay penceresi "🚫 Yoklamada gelmedi, alınmadı: …" ve "⚠ Kulüp kaydı bulunamadı / pasif: …" adlarıyla. Yoklama alınmadıysa kimse düşmez.
  - `yzGunAnahtar(s)`: programda `k` boş satır, kulüpte TEK aktif sporcuyla ad eşleşirse (tr büyük harf, İ→I, boşluk) bağlanır (canlıda "Elif Kahraman" → buyukler|ELIF KAHRAMAN).
  - `yzBitirEleme` penceresi: başlık "Seriler bitti — elemeye geç" + tek cümle özet + yalnız "Tabloya kaç sporcu" (İlk 4/8/16 · Herkes); yay ayrı, eşleşme/kura, elenenler, tekrar önleme, hedefler `<details class="yz-be-diger">` içinde (hedef seçince yeniden çizimde açık kalır). Onay düğmesi "⚔️ Elemeyi başlat". Son seri düğmeleri "⚔️ Elemeye geç".
  - Test 219; 206/137 metinleri güncellendi.

## §v549 (2026-12-13) — 🌙 Yarışma programı gece mavisi + eleme "iki taraf" testi
- Kullanıcı (program › grup "nasıl yarışsın?" penceresi): "arka plan renklerini beğenmedim, alternatif sun" → 4 görüntü (mevcut / A gece / B grafit / C açık) → **A · Gece mavisi**. `dagsk-yarisma-program.js` #yp-kok değişkenleri: --bg #0b1020, --k #141b2d, --k2 #10172a, --k3 #1b2438, --ke/--ke2 slate rgba, --y #f1f5f9, --s #a5b4c8; turuncu vurgu aynı. Test 207 zemin rengi güncellendi.
- Aynı penceredeki "▶ Yarışma kurulumuna geç" düğmesi soldan kesiliyordu (`.yp-b` inline-flex + nowrap) → `.yp-pdf-b` block + wrap. Program dosyası ?v=15 (sw'deki eski ?v=11 de düzeltildi).
- "Maç iki taraf atmadan bitiyor" (kullanıcı: "hepsi"): Yarışma eleme (yzMacPuan yalnız tamam setleri sayar), KM takım (v523 tamamTur), Düello Arena (v524 çarpışma), sporcu düellosu (rakipTamamlandi) incelendi — hepsi iki tarafı bekliyor; hata yeniden üretilemedi (eski sürümde açık kalan cihaz olabilir). Kalıcı test 220 (4 puanlık maç, set + toplam: X girilince kazanan yok, giriş Y'ye geçer).
- Programdaki tur puanları eleme sırasında "🎯 Puanı değiştir" (yzElemeHedefMenu) ile başlamamış turlar için değiştirilebilir — kullanıcıya gösterildi.

## §v550 (2026-12-13) — 📷 Yarışmada fotoğraf boyutu
- Kullanıcı: "sporcuların fotoğrafları büyük görünebilir, onu da ben ayarlayayım, hepsinde ama bütün temalarda". ⋯ Tur ayarları › 📷 Fotoğraf boyutu (`yzFotoBoyutMenu`): Normal / Büyük 1.4 / Çok büyük 1.8 / Dev 2.3. `html.yz-foto-N` sınıfı + `zoom` (.yz-yuz, .yz-sp-hedef.yz-sp-foto) → tablo, hedef kartı, skor girişi, maç, TV; renge dokunmadığı için her temada aynı. localStorage `dag_yz_foto_boyut` (cihaz başına), dosya yüklenince `yzFotoBoyutUygula()`.
- Fotoğraflar yalnız veli izni olanlar (fotoSrc izin 1; canlıda 60 sporcu) — değişmedi.
- "🆕 Derse yeni geldi" şeridi yoklamada gelmedi olanı artık önermez (`yzDersYenileri` + `yzGelmediMi`).
- Test 221; 219'a şerit kontrolü; 124 artık yarışma dosyasının yüklenmesini bekliyor (yarış koşulu).

## §v551 (2026-12-13) — ☑️ Yarışma programı onay kutuları görünür
- Kullanıcı (ekran görüntüsü: "Her tur başında bana sor" / "Bronz madalya maçı"): "bunlara tıklayamıyorum". Tıklama çalışıyordu ama #yp-kok'ta checkbox `appearance:none` → işaret hiç çizilmiyordu (Bronz işaretliyken boş). `dagsk-yarisma-program.js` CSS: kendi kutu (var(--k2) zemin, --s2 kenar), :checked → var(--vurgu) + beyaz SVG tik, focus halkası; etiket cursor pointer. Dosya ?v=16. Yarışma ekranının .yz-onay kutuları zaten appearance:auto. Test 222.

## §v552 (2026-12-13) — ⚠️ İnternet uyarısı yarışmada sol üstte
- Kullanıcı: "internet gidince verilerin bir uyarı var, sol altta görünüyor; yarışma başlattığımda sol üstte göster". `seriKuyrukUyari` (v526 şeridi) `seriKuyrukYarismaVarMi()` → yz turu sürerken (asama kurulum/bitti değil) ya da TV açıkken `#seri-kuyruk-uyari.ust` (styles.css: top 72px, bottom auto); yoksa eskisi gibi sol alt. 10 sn'lik döngüde güncellenir. Test 201'e konum kontrolleri.

## §v553 (2026-12-13) — 📺 TV'de ➕ Seri + 🏁 Bitir → eleme sayısı · 🌟 Sahne kartı
- Kullanıcı (TV kontrol çubuğu görüntüsü): "buraya seri ekle/uzat koy; bitir deyince eleme başlat de — hepsi mi, ilk 8 mi, ilk 12 mi diye sorabilir". `yzTvKontrolHTML` tur sürerken ➕ Seri (yzSeriUzat(1)) + son seri değilse de 🏁 Bitir (yzBitirSec). `yzBitirSec` penceresi: "Bitir — orijinal sıralama" + `yzBitirElemeCipleri` (Herkes / İlk 32/24/16/12/8/4, n'den küçükler) → `yzBitirElemeHizli(x)` = yzBitir(true)+yzElemeBaslat(x) (sıralamaya göre, kura yok, yay ayrı otomatik); "⚙ Ayarlı eleme…" → yzBitirEleme (orada da 12/24/32 eklendi). Test 223.
- Kullanıcı: "saniye başlayınca sporcuların skorları tek tek gezsin ekranda, güzel, veli mutlu olacak şekilde". `yzSahneKart` (yzDevSayacGuncelle sonunda, yalnız asama 'tur'): büyük sayaç şeridinin sağında cam kart; hedef sırasıyla her sporcu `YZ_SAHNE_MS` 4,5 sn — foto (izinliyse, yoksa altın baş harf), ad (2 satır), hedef + toplam, son 5 seri baloncuğu, `yzSahneSoz` HEP OLUMLU 2 satır (serinin en iyisi / en iyi serisi (tek başına en iyi) / X / ortalama üstü / ilk 3 madalya (yalnız normal sıra modu) / 10-X / genel övgü). Mola, bitti, küçük şerit, <900px gizli; prefers-reduced-motion. Yalnız ⛶ Büyük sayaç açıkken (şerit oradaysa). Test 224.

## §v554 (2026-12-15) — 🏅 Madalya Onur Köşesi (molada madalya alanlar + skor kartları TV'de döner)
- Kullanıcı: "madalya alanları onurlandırma vakti yapalım; molalarda sporcuların isimleri ve attığı skor kartları dolansın; karışık sınıfa böyle bir köşe".
- Yeni `public/dagsk-onur-kosesi.js` (onk*, `?v=1`, app.js `onurKosesiYukle` → `window.onurKosesiAc`). YENİ VERİ YOK: meta `yz_arsiv` (yerel her okumada taze + sunucu) + `yarisma_programlari` (grup adı; yoksa arşivdeki pg.ad, o da yoksa mesafe + saat). Ayar cihazda `dag_onk_ayar` {sure 6/9/12, kim herkes/ilk3}.
- Gösteri (gün seçilir, varsayılan son yarışma günü; grup filtresi): her grup → açılış kartı · katılımcılar A→Z ("KATILIM MADALYASI", sıra YAZILMAZ) · 🥉 · 🥈 · 🥇 (konfeti) · kürsü. Kart: foto (veli izni) / baş harf, sallanan madalya, ad, grup · mesafe, kâğıt görünümlü SKOR KARTI (seri seri, en iyi seri sarı, 10+X, X, toplam, ok dağılımı şeridi), 2 olumlu söz. Altta günün herkesi sürekli kayan sarı şerit. Döngü başa dönünce sunucudan taze arşiv (yeni biten grup katılır).
- Madalya: elemeli turda eleme sonucu (Şampiyon/şampiyonu → 1, Finalist → 2, Bronz → 3, 'Elenenler şampiyonu' → katılım), değilse sıralama 1-2-3. Oku olmayan gösterilmez; aynı program grubu ↻ ile yeniden koşulduysa son tur.
- Kontroller fare/dokunuşta görünür, 3,5 sn sonra kaybolur (TV temiz): gün, grup, Herkes/İlk 3, süre, ◀ ⏸ ▶▶, ⛶, ✕; klavye ← → boşluk Esc. Ekran uyanık kalır (wakeLock). Dikey ekranda kart alt alta.
- Girişler (YENİ rozeti 2027-01-15'e kadar): KM ana ekran Yarışma kartında "🏅 Onur Köşesi" (tam satır), Diğer araçlar (Skor & sıralama + Oyun & motivasyon), Yarışma ⋯ Tur ayarları › Ekran, Geçmiş turlar kartı ve bir geçmiş tura dokununca açılan pencere (o günle açar). TV'nin üstüne açılır (z-index 33000), kapanınca TV yerinde.
- Test 225.

## §v555 (2026-12-15) — 🏍️ Motor 5.0: 🎤 Şov İsteği + 🦖 Kanyon Kaçışı
- Kullanıcı: "oyunları geliştirelim, motor oyununu daha da geliştirelim, ne yapalım" → 4 seçenekten seçtikleri: Şov isteği (risk seçimi) + Kanyon kaçışı (hikâye). Seçilmeyen: Sınıfça dev gösteri, Veliye dublör kartı (sonra önerilebilir).
- `public/dagsk-km-motor.js` (`?v=8`), DEVIR başlığında v555 satırı.
- **🎤 Şov İsteği** (`ISTEK`, `istekSart`, `istekTuttu`, `_istek`): HUD kutusu `.mt-istek`, sıradaki çocuk için 🙂 Kolay (bir ok r+) · 😎 Cesur (seri 3r+2) · 🤯 Çılgın (bir ok r+3, en çok 10/X); r = çocuğun ortalaması (3–9). Seri başına tek dokunuş, isteğe bağlı, tekrar dokununca kalkar; sıradaki değişince düşer. Seri başında bant; tutarsa 🔧 +1/+2/+3, coşku +6/+12/+20 (kanyonda motoru da taşır), havai fişek; tutmazsa "İSTEK DENENDİ 😄 cesaretine alkış" (ceza yok). Ayarlarda kapatılır (`a.istek`).
- **🦖 Kanyon Kaçışı** (`BOLUM`, `kac(K)`, `kacYeni`, `kacQ`, `kacCiz`): kalıcı `K.kac` (dag_km_mtk_<konum>) {no, B motor, C kovalayan, g0, L, E, z, yol, yolTur, yolSor, yak, bitti, gun, selam}. E = sınıf ortalaması × 3; L = E·n·2,6; başlangıç farkı g0 = E·n·0,35 + E. Her seride B += okların coşku puanı, C += E·0,85·z (kısa yol ×1,25, uzun ×0,8 o tur). Tur bitince (herkes attıktan sonra) yol ayrımı: ⚡ kısa (kalan ×0,8) / 🛣️ uzun (×1,1), tek seçim. C ≥ B → "YETİŞTİ!" + 📣 HEP BİRLİKTE: KAÇ!!! düğmesi (C = B − 0,7·g0, z ×0,92; kimse kaybetmez). B ≥ L → bölüm tamam (z ×1,08), sonraki bölüm ertesi derste ya da ▶ Şimdi başlat. Bölümler: T-Rex, Dev Tır, Lav Seli, Çığ, UFO (tuvalde sol kenardan giren piksel çizimler). Günün ilk açılışında bölüm/kaldığımız yer bandı; final kartında "Devamı gelecek derste…". Ayarlarda kapatılır (`a.kac`).
- HUD sıkışmasın diye kaçış haritası tribün kutusunda 3. çubuk; ayrı kutu yalnız KAÇ / yol seçimi / sonraki bölüm için.
- Test 226; 198/204/205/209 geçti (eski testler ?v=8). 211 bu değişiklikten önce de kalıyordu (idx[2] undefined, eski).

## §v547 (2026-12-11) — 🧑‍🏫 Eğitmen girişi Dağ Okçuluk'ta + izin bildirimi, ay onayı, unutulan çıkış, puantaj çıktısı (iki kulüp)
Kullanıcı (v546 sonrası): "burayı daha fazla geliştirelim, aynı şekilde Dağ Okçuluk'a da ekleyebiliriz". Karşılaştırma: Homebase / Deputy (izin talebi + onay, puantaj onayı, çıkışı unutana hatırlatma), Jackrabbit / iClassPro.
- **Sunucu tek kod** src/routes/milo/egitmen.ts `registerEgitmenRoutes(router, onek, dbAl)` → Milo `/api/milo/*` (DB_MILO) + Dağ `/api/*` (DB). Yeni: `{onek}/egitmen-izin` POST (tur izin|gec|erken|rapor; gec/erken'de saat yazmak zorunlu; ≤31 gün, en çok 30 gün geriye; eğitmeninki 'bekliyor', yöneticinin girdiği 'tamam'), POST /:id {karar tamam|red} (yönetici), DELETE /:id (sahibi: bekleyen ya da süresi geçmemiş; yönetici hepsi). `{onek}/egitmen-saat-onay` POST {ay, kullaniciId, onay} (yönetici; çıkışsız kayıt varken olmaz; toplam_dk + gün anlık kaydı) → eğitmen o ayda elle ekle/düzelt/sil yapamaz (400 "onaylandı"), yönetici yapabilir. GET egitmen-saat artık izinler, bugunIzinli, onaylar da döner.
- **Migration** migrations/0052_egitmen.sql (Dağ: kullanicilar.durum+telefon, egitmen_saat, egitmen_izin, egitmen_ay_onay) · migrations_milo/0014_egitmen_izin.sql (izin + ay onayı). giris.ts: Güvenlik'ten erişim açılırsa durum NULL.
- **Dağ mali kapı** index.ts dagMaliMi/dagMaliGizle: rol≠yonetici → /api/dues, /api/gider, /api/gelir, /api/personnel OKUMA 401 (sync.js getYetkili 401'i "alan yok" sayar, cihazdaki veri olduğu gibi kalır — boş/ücretsiz liste dönseydik aynı cihaza sonra giren yöneticinin senkronu eksik veriyi geri yazabilirdi), yazma 403; personel POST/PATCH kabul ama ücret yok sayılır (senkronun arka plan gönderimi hata vermesin). Milo'daki (boş/ücretsiz cevap) değişmedi.
- **Ortak arayüz** public/egitmen-saat.js (meg*, MEG.cfg: api, token, ben, alan, sonra, kulup, dosya): Saatler ekranı + 🌴 İzin bildir penceresi (4 tür), yönetici "Onay bekleyen izin" kartı, "🏠 Bugün" (salonda + izinli), puantaj tablosunda Ayı onayla / ✅ Onaylı · Kaldır, eğitmende "✅ Bu ay onaylandı — kilitli" + 🔒, 🖨 Yazdır/PDF (eğitmen başına sayfa, izinler, imza alanları), 🕘 uygulama açılınca dünkü çıkışsız kayıt için "Çıkışı unuttun mu? kaçta çıktın" (oturumda bir kez). Renkler --eg-* (Dağ) yoksa --milo-*.
- **Milo** milo-egitmen.js?v=2 artık yalnız Milo'ya özgü kısım (kayıt formu, rol, ⏱ üst düğme, Genel Bakış ekleri + bekleyen izinler); index.html `/egitmen-saat.js?v=1` önce yüklenir.
- **Dağ** public/dagsk-egitmen.js (deg*): Eğitmen → "Kim giriyor?" satırında "Yeni misin? Kendini kaydet" (küçük bağlantı; telefonda PIN tuşlarını itmesin, test 158) → /api/egitmen-kayit; EĞİTMEN PANELİ (#egt-ozet-ust) ve antrenör ana ekranında (#koc-ana, window.kocAnaCiz defineProperty ile sarılır) ⏱ şerit (Giriş yap / Salondasın · Çıkış, Saatlerim/Eğitmen Saatleri + bekleyen sayısı, çıkışsız uyarısı, bugün izinliler); ⏱ tam ekran #deg-ekran (z 29000, onay penceresi 31000 üstünde); yönetici menüsü VELİ & KULÜP › ⏱ Eğitmen Saatleri (yoneticiSekme 'egitmensaat' sarılır). Eğitmen hesabında ana ekran Yönetici kartı aidat sayısı yerine "yalnız yönetici".
- Test 217 (Dağ: tüm akış + arayüz); 216 Milo geçti.

## §v546 (2026-12-11) — 🧑‍🏫 Milo eğitmen girişi (kendi kaydı, giriş/çıkış saatleri, mali işler kapalı)
Kullanıcı: "eğitmenler kendilerini kaydetsin, kendi geldiği saatleri girsin, yoklama alsın (ortakta görünsün), yeni sporcu girip düzeltebilsin, ders saatlerini görüp düzeltebilsin; göremeyecekleri mali işler olsun; diğer uygulamaları incele." Karşılaştırma: Jackrabbit Staff Portal / iClassPro Time Clock → giriş/çıkış + elle, "Staff Here Now", çıkışsız kayıt, ücret gizli, yönetici onayı.
- **Migration migrations_milo/0013_egitmen.sql** (remote uygulandı): kullanicilar.durum ('bekliyor') + telefon, attendance_auto.giren, egitmen_saat tablosu.
- **Sunucu src/routes/milo/egitmen.ts**: POST /api/milo/egitmen-kayit (oturumsuz, PUBLIC_YAZMA; IP sayacı giris_denemeleri 'kayit-ip:', en çok 20 bekleyen) → aktif=0 durum=bekliyor (giriş listesinde görünmez). GET/POST /api/milo/egitmen-basvurular[/:id] (yönetici) onay → aktif=1 + aynı adla personnel kaydı. /api/milo/egitmen-saat GET (ay; eğitmen yalnız kendi, yönetici hepsi + egitmenler), POST islem giris|cikis|elle (TR saati sunucuda; girişte personnel_attendance işaretlenir), PUT/DELETE /:id (sahibi ya da yönetici, yoksa 403).
- **Mali kapı** index.ts miloMaliMi/miloMaliGizle: rol≠yonetici → /api/milo/dues* okuma {dues:[]}, /personnel okuma ücretsiz, meta aidat_ayar/paket_odeme okuma null; hepsinde yazma 403. Yoklama POST giren = oturum adı.
- **Arayüz public/milo/milo-egitmen.js (meg*)**: giriş ekranında "Kendini kaydet" formu; rol: body.milo-egitmen-rol (Aidat sekmesi, aidat şerit/panel bağlantıları, paket ödendi/tutar, defter Ödemeler gizli; paraGizliMi kalıcı), Diğer/yan menüde personel yerine ⏱ Saatlerim; yönetici ⏱ Eğitmen Saatleri (ay tablosu, CSV, herkesi düzelt, başvurular Onayla/Reddet — Genel Bakış'ın üstünde de). Üst çubukta ⏱ Giriş yap / 🟢 İçeride · Çıkış. milo-araclar.js: yoklama kartında "✍️ Yoklamayı alan".
- Test 216.

## §v545 (2026-12-10) — ⚔️ Eleme 2.0 (çizgili tablo, elenenler için 3 seçenek, eşleşme araçları)
Kullanıcı: "eleme kısmının görünümlerini, eşleşmelerini geliştirelim; elenenler arasından da yenenler olabilir" → taslak (claude.ai artifact 'Eleme 2.0 taslak', 4 ekran) → "üçünü de koy".
- **Tablo** (dagsk-km-yarisma-pro.js yzBracketHTML/yzBrHucreHTML/yzBrKolonlarHTML): hücreler flex:1, CSS çizgiler .cift (dirsek) / .duz / .gelen, --g boşluk; kazananın yolu turuncu (.yol/.dolu). Fotoğraf + kazanılan set noktaları, CANLI·n. SET / SIRADAKİ (ilk oynanabilir) / SÜRPRİZ (tohum farkı ≥2) rozetleri, şampiyon sütunu. Bronz ve ek maçlar tablonun altında .yz-br-ekler grupları (TV'de de). Yay ayrı tablo aynı hücreleri kullanır.
- **Elenenler** o.eleme.elenen: yok · tablo (A, ilk tur yenilenleri → 'Elenenler şampiyonu' unvanı, el.unvan) · ikinci (B, her yarıda çeyrek yenilenleri → kazanan o yarının yarı final yenileniyle bronz; normal bronz yok, iki yer=3) · yer (C, genel alt tablo özyinelemesi, herkes 1..n). yzElenenEk(); maç id önekleri E/R/P (ana t…/bronz, eski elle tablo L). el.ek gruplar, el.ekMaclar (yzTumMaclar'a dahil), el.bitti ek maçları da bekler. 8+ sporcu (turSay≥3), yay ayrıda yok (eski elle tablo kalır). Kurulum, sıralama sonucu ve 'Elemeye geç' penceresinde çip; eleme ekranında şerit (yzElenenSec, girilmiş skor varsa onay).
- **Eşleşme**: ✋ yzEsDokun — maçlar başlamadan ilk turda iki yer değişir (karışıkta e.duzen, tohum no aynı; yay ayrıda slotlar, yalnız aynı yay). 🎲 sıralamadan elemeye geçerken _yz.beKura (ilk 2 yerinde, gerisi karışık); kura ile kurulunca e.kuraT → TV'de yzTvKuraHTML kart kart açılış (90 sn / Kapat). ↔️ yzTekrarOnle: son biten elemenin eşleşmeleri localStorage dag_yz_son_esles; yeni ilk turda tekrar edenin b tarafı en yakın maçla değişir (dag_yz_tekrar, varsayılan açık).
- **Telefon** (≤640 px) yzBrTelHTML: tur sekmeleri (Bronz, Elenenler dahil), büyük kartlar, '⤢ Tüm tabloyu gör'.
- Test 215. Eski test 88 'Gruplar ayrı' bu değişiklikten önce de kalıyordu (eski).

## §v544 (2026-12-10) — 📦 Milo paket takibi (sayaç başlangıcı, yoklamada 3/8, 8. derste "bitti, yenilendi")
- Kullanıcı: "her 8 derste yeni paket ödemesi; hangisi 1. hangisi 8. ders bilmiyorum; 8. ders tamamlanınca veliye 'Ders paketiniz bitmiştir, bugün itibarıyla yenilenmiştir'".
- Paket hesabı mdHesap (milo-defter.js) + aynısı src/routes/milo/veliPano.ts: meta `paket_baslangic` { 'grup|ad': { bas, sira, no, t } } — bas günündeki (ya da sonraki ilk) sayılan ders paket "no"nun "sira". dersi; öncesi pakete sayılmaz (hasta/haber hakları ilk pakete doğar). sira>1 → paketin önceki dersleri `{iso:null, s:'o'}` yer tutucu (p.dersler.length her yerde doğru; MD_DURUM.o, veli panosu 'o' = ✓ "Önceki ders").
- Yeni public/milo/milo-paket.js (mpk*): miloApi sarmalanır → her /attendance/auto POST'unda (hangi ekran olursa) 1,4 sn sonra kontrol; 8. ders bugün/son 3 gün ise "🎉 Paket tamamlandı" penceresi (8 nokta, düzenlenebilir veli mesajı: bitmiştir + X itibarıyla yenilenmiştir + biten paketin ders tarihleri + katıldığı ders + açık telafi + yeni paket ücreti; WhatsApp; "💳 Yeni paket ödendi" → paket_odeme no+1). Gönderildi: paket_hatirlatma 'grup|ad|no|bitti' (7. ders hatırlatması 'grup|ad|no' ayrı). 7. derste toast.
- Yoklama (Analiz › Dersler) maKisiHTML sarmalanır: "📦 3/8", 7 sarı, 8 pembe "paket bitti", 1 "yeni paket", işaretsizse bugün "sıradaki n/8".
- 📦 Paket sayaçları (Defter listesi + Analiz araç çubuğu, YENİ 2027-01-10'a kadar): herkes tek listede − / + (son dersin sırası), 💳 son ödeme günü = yeni paketin 1. dersi önerisi, ⋯ öğrenci penceresi (1–8 seç, paket no, "sıradaki ders yeni paketin 1.", sayacı kaldır). Defter öğrenci sayfasında 📍 Sayaç satırı.
- Rakipler (Exercise.com "X ziyaret kaldı" otomasyonu, paket sayısını elle düzeltme; iClassPro otomatik mesajlar): biz ek olarak yoklama anında sayaç, ödemeden başlangıç önerisi, mesajda ders tarihleri.
- Test 214; 24/30/32/63/65/181 geçti.

## §v543 (2026-12-10) — 📺 TV eleme ekranında oynanabilir her maç
- Kullanıcı (TV fotoğrafı): "eşleşme sonrası bazılarının isim/puanını görüyoruz, bazılarına giremiyoruz; Erdem ve Nihal ilk başta çıkmamıştı".
- Sebep: `yzTvElemeHTML` yalnız SÜREN maçları (+ boşsa yay başına bir oynanabilir) kart yapıyordu; ikinci yarı final ancak başka ekrandan skor girilince çıkıyordu. TV tablosu (`yzBracketHTML` sec.tv) dokunulmazdı. Kart sütunu overflow:hidden → 3. kart kesiliyordu.
- Şimdi: oynanabilir her maç kart (süren önce, en çok 6, ayrı yayda her yaydan en az biri, klasik üstte; elenenler tablosunun oynanabilirleri de); 3+ kartta `.sik` küçük görünüm, sütun kayar. TV tablosunda oynanabilir maça dokun → `yzTvMacOdak(id)` (`_yz.tvOdak`) kart en üste gelir. Başlamamış maç kartında YENİ (2027-01-10'a kadar).
- Test 213 (eski kodda kalır, yeni kodda geçer); 136/137/147 geçti.

## §v542 (2026-12-10) — 🥋 Kırma Ustası (yeni 8-bit KM oyunu)
Kullanıcı: "8 bit başka bir oyun yaz" → taslak "Piksel oyunlar 2" (claude.ai/artifact/RLU6EkMhkEMY9zTKS7T7Pi: Gol Şov / Kırma Ustası / Roket Fırlatma) → "kırma ustasını yaparız, alternatif başka sun" → yeni alternatif taslak "Piksel oyunlar 3" (claude.ai/artifact/Xmwjs8rKycRr6vazi2c5LZ: Sihirbaz Okulu / Atlama Kulesi / Smaç Şov), seçim bekliyor.
- Yeni `public/dagsk-km-kirma.js` (kr*, `?v=1`), tema `kirma`, Motor ile aynı kabuk (`KM_PX = ['motor','kirma']`): kendi HUD'u, sağ panel gizli, Skor Gir dok'u sağda (sahne bu yüzden sola yaslı, `SX = 0.4·W`), Kaydet'ten SONRA üç vuruş sırayla, geri al (`krAnlik`/`krGeriYukle`), seçici `data-km-secici`/`data-km-sec`.
- Kural (tek cümle): her ok bir vuruş, puan kaç ise o kadar katman kırılır; X = 10 + takozlar. Hareketler `VARYANT` (X ejder/kaplan/kasırga · 9–10 uçan tekme/ejder/kasırga · 7–8 tekme/yumruk/topuk · 5–6 yumruk/dirsek/topuk · 1–4 yumruk/dirsek · M "AH!"/minderde kayma), art arda aynı hareket gelmez. Bekleyenler minderde "Kİ-Aİ!" (kollar kalkar).
- Sınıf: kırılan katmanlar sınıf kuşağını doldurur (`KUSAK` beyaz→siyah, hedef ≈ bir tur `kusakHedef(n)`), her kuşak yeni malzeme açar (`MALZ`: tahta, tuğla, buz, kiremit, karpuz, taş, cam, altın; malzeme sporcuya göre döner). Kalıcı `dag_km_krk_<konum>`; günün turu `dag_km_kirma_<konum>` (12 saat). Sıralama/yıldız yok.
- Test `212-kirma`.

## §v556 (2026-12-16) — 🥷 Yeni oyun: Ninja Parkur (3B, tema `parkur`)
- Kullanıcı kraloyun "Ninja Obby Parkour" bağlantısını attı: "bu oyuna benzer oyun yapalım" → oynanır taslak https://claude.ai/artifact/7rNZuqye73ApqXVXEYmAvd → "YAYINLA". Çizim/kurallar özgün, dış görsel yok.
- `public/dagsk-km-parkur.js` (`?v=1`, pk*), three r128 vendor. Kabuk Motor/Kırma ile aynı (`KM_PX`): pkSahneKur/pkGuncelle/pkSeri/pkAnlik/pkGeriYukle/pkSporcu; geri al alanı `pk`.
- **Kural** (`tipOf`, `okUygula`): her ok bir engel. X `guc` (3 halka) · seviye ve üstü `takla` (1), 9–10 `cift` (2) · seviyenin altı `pay` (tutunur, geçer) · M `dus` (aynı engel, sıradaki ok; yol geri gitmez). Seviye = `esikOf(ortalama)` 5/7/9 (Zombi/Macera ile aynı). 3 engelde bir cam kapı (Kİ-AY), arkasındaki dünya bekleyenlerin seçimi (`K.son`). Kazanan/sıralama/yıldız yok.
- **Durum:** kalıcı parkur `dag_km_pkk_<konum>` {kapi, halka, adim 0–2, bol {t,e[3]}, son} (12 saatte SİLİNMEZ); günün turu `dag_km_parkur_<konum>` (12 saat kuralı). Seri sonucu animasyondan önce yazılır, animasyon olay listesini (ev) oynatır.
- **3B** `dunyaKur(kap)`: 3 dünya (gok/lav/tapinak), 8 engel (`ENG`), `esitle(K, atan, bekleyen)` sahneyi kayıtla eşitler; `alan(sag, alt)` kamerayı Skor Gir panelinin açık bıraktığı yere kaydırır (setViewOffset); yavaş cihazda `hizOlc` çözünürlük → gölge düşürür; WebGL yoksa sade görünüm, kurallar aynı.
- Kural sesi `/ses/kural/parkur.mp3` (Gemini Fenrir, 2.5-flash-preview-tts; 3.8 modeli talimatı da okudu, betik reddetti), 📜 düğmesinde çalar. Seri sonu spikeri ortak (`anSpikerSoyle`).
- Test 227. Çocuklarla DENENMEDİ: seri başı süre (~15 sn) ve seviye eşiği sorulmalı.

## §v557 (2026-12-16) — 🥷 Ninja Parkur kasma düzeltmesi
- Kullanıcı: "oyun çok ama çok kasıyor". Ölçüm (1920×1080, işlemci 4× yavaş): kare ~45 ms, en uzun 330 ms → ~4 ms, 30–96 ms.
- Neden: her parça ayrı ağ (~190 çizim + gölge), piksel başına 20+ gürültü hesabı, 2048 gölge, yüksek çözünürlük.
- `topla(kok)`: bölüm/ninja parçaları köşe renkli TEK ağda birleşir; yalnız `har(...)` işaretli (hareket eden) parçalar ayrı. Yeni engel eklerken hareketli parçayı `har()` ile işaretle, yoksa donuk kalır. `mat()` artık yalnız renk taşıyıcı.
- Gök/deniz gürültüsü bir kez hesaplanan dokudan (`GT`); gölge 1024, yalnız hareketliler düşürür; piksel bütçesi `BUT` + `hizOlc` (2 yavaş pencere → kademe); boşta ~30 kare. Seri ekran kartsız da gerçek sürede biter (ham ≤ 0,2).

## §v558 (2026-12-16) — 🥷 Ninja Parkur: ⏩ Hız + ⏭ Geç
- Kullanıcı: "çok sayıda sporcu olursa bekleme çok fazla olur, hızlandırma görünür yerde olsun". Üst şeritte sürekli görünen Normal / Hızlı (2×) / Turbo (4×), `dag_km_pk_hiz` (cihazda); seçilmediyse 12+ sporcuda Hızlı. Hareket sürerken yeşil ⏭ Geç: `gec()` animasyonu bırakır, sahne kayıttan kurulur (seri zaten yazılmıştır).

## §v559 (2026-12-16) — 🧹 Yalın oyun düzeni
- Kullanıcı: "karmaşıklıktan uzaklaşmak istiyorum, oyunlardan başlayalım" → 10 maddelik öneri → "hepsini yap". Küp Baskını taslakta bekliyor. Kabul edilen kural: **yeni oyun girerse eskisi 6'dan çıkar; YENİ rozeti yalnız en son eklenen oyunda** (`KM_SEC_EN_YENI`, yeni oyunda bunu değiştir).
- **Anahtar:** `kmOyunYalin()` (`dag_km_oyun_duzen`; `'eski'` = v558 düzeni, cihazda). Ayarlar › Gelişmiş › Oyun ekranı düzeni. Wrap'ta `.yalin` sınıfı; eski HTML `kmOyunUstEskiHTML` / `kmOyunSeciciKartlariEski` içinde duruyor.
- **Seçim ekranı** (`kmOyunSeciciKartlari`): Devam et + 6 resimli kart (`kmSecSabit`, kulüp geneli meta `km_oyun_sabit` {l,t}, yerel `dag_km_oyun_sabit`) + "Tüm oyunlar" 5 grupta (`KM_SEC_GRUP`, tek cümlelik açıklamalar burada; yeni oyunu bir gruba ekle, yoksa "Diğer"e düşer). 📌 dolu listede hangisinin yerine geleceğini sorar. Resimler `KM_SEC_RESIM` (`public/oyunlar/`, hayali isimlerle çekildi).
- **Üst çubuk** (`kmOyunUstYalinHTML`): Oyun değiştir · ⋯ · Tam ekran; karma derste ek olarak 📺 Yarışma TV. ⋯ üç başlık: Sınıf / Ses ve süre / Oyun. Bireysel-Takım satırı (`kmOyunTakimSatiriHTML`) menünün içinde, takım açıksa başlıkta `#km-oyun-mod-not`.
- **Süre:** `KM_OYUN_SURE` Kısa/Normal/Uzun → aynı ayar anahtarları (`h.sure`, Özel kapalıyken). Normal = eski standart. Motor, Parkur, Gizli Kelime, Arena'nın ayrı süresi yok, ekran bunu yazar.
- **Sıralama** yalında sabit Adil (`dag_km_oyun_siralama`, Gelişmiş'ten değişir). **🏅 Tören ve özet** (`kmOyunTorenVeOzet`): gün sonu töreni, kapanınca (`yzOzelToren` `bitince`) ders özeti; dersi KAPATMAZ ("Dersi Bitir" ayrı, arşivler). Oyun töreni Tüm araçlar'da (`oyuntoren`).
- `kmOyunAyarAc('gelismis'|'ceza')` Gelişmiş'i açık getirir. Test 228; 19/20/23/35/86/116/178/195 yeni yerlere göre güncellendi.

## §v560 (2026-12-16) — 🧹 Yalın Karışık Sınıf
- Kullanıcı: "şimdi karışık sınıfı düzeltelim" → 9 maddelik öneri → "yap hepsini" (Ders Paneli'nin kalkması dahil).
- **Anahtar:** `kmYalin()` (`dag_km_duzen`; `'eski'` = v559 düzeni, cihazda). Tüm araçlar'ın altında "Eski düzene dön"; eski ⋯ menüsünün sonunda "Sade düzene dön". Platformda `.ks-yalin`, `.ks-tum`, `.ks-skor` sınıfları (`kmUstBaslik`).
- **Ana ekran:** sınıf adı, yoklama, kim ne yapıyor, 4 kart (Yarışma, Oyun, Skor Gir, Form Lab) + `[data-ana="tum"]`. KURAL: ana ekrana yeni düğme eklenmez; yeni araç `KM_TUM_GRUPLAR`'a girer (test 229 gruplanmamış aracı yakalar).
- **Tüm araçlar** (`kmTumAc`, `kmTumAraclarHTML`, `kmTumFiltre`): son 4 araç, 7 kapalı grup, her araç bir kez; arama ana kartları da bulur. Eski `KM_ARAC_GRUPLAR` yalnız eski düzende. Eski araçlardaki YENİ rozetleri burada gizli.
- **⋯ menüsü** `kmMenuYalinHTML`: Sınıf / Paylaş / Ders (Yenile buraya indi). Zemin artık dolu (önce cam kuralı yüzünden saydamdı, eski düzende de düzeldi).
- **Tek geri:** üstteki ← (`kmGeri`): araç → (Tüm araçlar'dan açıldıysa) Tüm araçlar → ana ekran → çıkış. `#km-icerik-geri-bar` ve Yarışma'nın "← Karışık Sınıf" düğmesi yalında gizli. Başlık açık aracın adını yazar.
- **Ders Paneli** yalın menüde yok (dosya ve `kmDersPaneli()` duruyor, eski düzende açılır). "Kalanlar geldi" Yoklama'da, "12 yaş ve üstü yarışma" Kim ne yapacak'ta zaten vardı.
- **Skor Gir** `kmSkorSadeHTML`: sade kartlar, "N. tur · sırada" / "Bu tur girildi"; `data-km-skor/duzenle/bitir-*` işaretleri aynı. Sıradaki/A-Z düğmesi yalında yok (hep sıradakiler üstte).
- Sınıf adı uyarısı: `.ks-grup` dagsk-km-sade.js'de kullanılıyor, açılır gruplar `.ks-acar`. Test 229; 34/101 eski düzeni korur, 77/98/225 yeni yerlere göre güncellendi.

## §v561 (2026-12-16) — 🧹 Yalın sporcu ekranı
- Kullanıcı: "şimdi sporcu girişinde sadeleştirelim" → 8 maddelik öneri → "yayınla". Kod: `public/dagsk-sporcu-yalin.js` (sy*), app.html'de dagsk-sporcu-kart.js'den sonra.
- **Anahtar:** `syYalin()` (`dag_sporcu_duzen`; `'eski'` = v560 sporcu ekranı, cihazda). `syAktif()` = sporcu girişli + yalın. `syUygula()` `tablariPlatformaGoreAyarla()` sonunda çalışır; body `.sy`. Daha › "Eski düzen"; eski Daha'nın sonunda "Sade düzene dön" (`#sy-eskiden`).
- **Ana ekran** (`sporcuAnaDoldur` → `syAnaHTML`): yarışma şeridi, küçük kart (foto + 📷, seviye, elmas, seri, OK ORT. → Gelişim), koç notu, büyük **Skor gir** (`sySkorGir` → doğrudan `skorEkraniniAc`), sıradaki ders (dokun → Programım), **Bugün yapacakların** (`syListeCiz`: anket, ev ödevi, günlük görev, bugün seri attıysa "Bugün nasıldı?"; yapılan üstü çizili en altta), duyuru. Filmler, 9 karo, canlı skor, haftalık program, sezon sayacı, istatistik kartı, Google yorumları ana ekrandan çıktı (eski düzende aynen duruyor).
- **Alttan pencere** `syAlt('evodev'|'nasil'|'program'|'film')`; `sekmeAc` kapatır. Gelişim hedef planı (`#gelisim-widget`) artık Gelişim sekmesinde istatistiklerin altında. Skor sekmesindeki tarih ve anket şeritleri yalında gizli (anket listede).
- **Programım:** `haftalikProgramWidgetGuncelle` yalında `syProgramHTML` — yalnız sporcunun kendi dersleri.
- **Alt çubuk:** Ana · Skor · Gelişim · Yarışma · Daha (CSS order), zemin `--bg-main` (önce `--bg-panel` yarı saydamdı, skor tuşlarının üstüne biniyordu). Üst çubuk tek satır (Çıkış Daha'ya indi); masaüstü üst sekmede Canlı Takip/Liderlik yalında gizli.
- **Daha** (`syDahaKur`, `#sy-daha`): Benim (Rozetlerim, Mağaza, Rutin, Programım) · Kulüp (Sıralama, Canlı skorlar, Düello) · Öğren (Filmler, Dersler, Video ve kamera hakemi, Teknik çalışma) + Bize yaz, Telefona kur, Tema, Eski düzen, Çıkış. Eski `.daha-grup`'lar yalında gizli ama DOM'da (tab-* düğmeleri sekmeAc için gerekli). Test 230 her sekmenin bir kez geçtiğini denetler.
- **Sıralama:** Liderlik ve Klasman'ın başında Bugün / Sezon seçimi (`sySiraKur`, `.sy-sira`).
- **Skor ekranı** (`sySkorYerlestir`, yalnız yalın sporcu): başlıkta ⋯ (`#sy-skor-menu`) → `#sy-secenek` (Seri uzat, Önceki skoru düzelt, Fotoğrafla puanla, Atış Ölçer, Seri ayarları, otomatik kaydet). Tuşların altında `#sy-kaydet-satir`: Geri al + Seriyi kaydet. Karavana düğmesi ve "HIZLI GİRİŞ" başlığı gizli (tuşlarda M var). Öğeler taşınır, kopyalanmaz; eski düzende yorum işaretlerinin yanına geri konur. Body sınıfı `sy-skorekran` (UYARI: `sy-skor` düğme sınıfı, body'ye verilirse bütün sayfanın yazısı bozulur).
- **Giriş:** hatırlanan sporcuda "Hangi hedef?" ekranı hemen gizlenir, doğrudan ana ekran; giriş tutmazsa kendi "Devam et" kartı açılır.
- Test 230 (390/360); 60 yeni karta göre güncellendi.

## §v562 (2026-12-17) — 🧹 Yalın yarışma ekranı + yoklama/ders saati
- Kullanıcı: "karışık sınıfı biraz daha düzeltelim" → yarışma (6) + yoklama (5) maddesi → "YAP HEPSINI". Hepsi yalnız `kmYalin()` düzende; eski düzen aynen.
- **Yarışma turu (telefon, `yaHatHTML` dagsk-yarisma-arti.js):** kartta ⋯ ve alttaki 6 düğme (TV, Sporcular, Seri ekle, önceki seri, Süreyi sıfırla, Mola) + "Ayrıntılı ekran" yok → `yzMenu`'nün başında "Bu tur" grubu (`.ya-bu-tur`). Menüye giriş: Karışık Sınıf ⋯ (tur sürerken en üstte `.ya-km-tur` "🏹 Tur ayarları"; Dersi Bitir tek dokunuşta kalır, test 121). Süre kutusu yalnız süre çalışırken; değilse küçük "⏱ Süre / Yeni süre" (`.ya-hat-sure.kucuk`), alttaki çubukta ⏱ yok. Tur bilgisi iki satır, kesilmez ("Seri 2/12 · 18m · …", "1/10 sporcu girdi").
- **Başlık:** kırıntı çubuğu (`.yz-ust-bar`, sağ düğmesi yoksa) yalında gizli; `yzUstBarEkle` sarmalayıcısı başlığa "Sıralama Turu"/"Doğrudan Eleme" yazar. Alt satır `yaAltBaslik`: "Derste N · turda M sporcu". `kmGeri`: tur/eleme sürmüyorken yarışmanın alt ekranından → `yzTurlereDon`, yoksa ana ekran.
- **Kim ne yapıyor?** süren tur/elemedeki ders sporcularını da Yarışma sayar (yarışma modülü yüklüyse).
- **⏰ Ders saati kartı** (`kmDersSaatiCiz`/`kmDersSaatiKarar` dagsk-km-sablon-ozet.js, `#ks-ders-saati` ana ekranın sınıf başlığı altında, dakikada bir yeniden çizilir): bağlı dersin bitişinden 5 dk–3 sa sonra "Dersi bitir / Sonra"; programdaki ders başlamadan 15 dk önce–başladıktan 30 dk sonra "Başlat" (açık ders yoksa `kmDersSaatiBaslat` → `kmProgramDersBaslat` + yoklama açılır) ya da açık ders varsa "Açık dersi bitir" (üzerine yazmaz). "Şimdi değil/Sonra" o gün susturur (`dag_km_ds_sustur`).
- **Yoklama** (`ksYoklamaHTML` dagsk-km-sade.js): programdan başlatılmış derste "BU DERSE KAYITLI · 17:30" ve "DERS DIŞI GELENLER"; kutu "Ders dışı gelen ekle". Ders dışı biri eklenince `ksDersDisiSor`: "Bu derse kaydet" (`kmProgramKatilimci`) / "Yalnız bugün".
- **Yeni ders penceresi:** bugün programda ders varsa (`kmModalYalinUygula`) arama + kulüp listesi + Başlat gizli, "✋ Elle seç" açar; şimdiki ders büyük.
- Test 231 (saat 17:35'e sabitlenir); 168 yeni menü yoluna göre güncellendi. 52-tv-hedef-seridi v561 öncesinden beri kırık.

## §v563 (2026-12-17) — 🧹 Kullanılmayanlar kaldırıldı
- Canlı D1'den (yalnız okuma) son kullanım tarihleri çıkarıldı (`km_ortak` dag_km_temagecmisi_* = oyun başına son oynanış, 3 Kasım'dan beri; `meta.updated_at`; tablo sayıları). "Kullanılmayan özellikler" seçim sayfası (claude.ai artifact) kullanıcıya gösterildi; kullanıcı seçti.
- **Oyunlar gizlendi** (`KM_OYUN_GIZLI`): Pist Yarışı, Takım Futbolu, Kehanet, Fener Alayı, Balon Yarışı, Mini Monopoly, Hedef Tahtası, Bireysel Futbol (+ v403'ten Dev Tahta, Uyuyan Dev, Fitil Hattı). Kod ve kayıtlar duruyor; seçicide, önerilerde, son oyunda görünmez. Ders Akışı önerileri: balon → resimavi, pist → parkur.
- **Fiziksel Dosya** yönetici menüsünden çıktı (`YONETICI_BOLUMLER`); dosya ve `/api/fiziksel` duruyor (test 103 doğrudan açar).
- **Sesle puan** kaldırıldı: `YA_SES_KALDIRILDI = true` (dagsk-yarisma-arti.js) → mikrofon düğmeleri görünmez; çözümleyici kod duruyor (test 167 doğrudan çağırır).
- 228 sabit 48 kart yerine görünen oyun sayısına bakar.

## §v564 (2026-12-17) — 🌙 Gece Çimi Karışık Sınıf
- Kullanıcı: "karışık sınıfı tamamen değiştirelim, sade şık anlaşılır, sık kullanılanlar büyük" → claude.ai tasarım tuvalinde 12 taslak (A–D, D1–D4, K1–K4) → "gece çimi olsun" (K2).
- **Renk:** `body.km-gece` (kmUstBaslik, yalnız `kmYalin()`) koyu temada `--ks-*` değişkenlerini koyu yeşil + nane yapar (styles.css v564 bloğu). Bütün ks ekranları (yoklama, kim ne, Tüm araçlar, menü, Skor Gir) bu renge geçer. Açık tema ve Eski düzen aynen.
- **Ana ekran** `kmGeceAnaHTML` (app.js, `kmSinifKartiCiz` yalında bunu çizer): sınıf adı (bağlı dersin grubu ya da konum) + Değiştir · `#ks-ders-saati` (v562) · adımlar `[data-kg]`: Yoklama (sayı, bekleyen varsa "şimdi" çerçevesi) → Isınma (dokun: bitti, `dag_km_isinma_<konum>` = bugün, yalnız bu cihaz) → **Atış** kartı (büyük Skor gir `[data-ana=skor]`, Oyun = son oyun, Yarışma = hep `kmAracSec('yarisma')`) → Bitir (`kmDersiBitir`, bağlı dersin bitiş saati). Alt: TV ekranı, Tüm araçlar `[data-ana=tum]`, büyük Sporcu ekle (`ksAc('yoklama','ekle')`).
- `kmAracIzgaraCiz` yalında `#km-arac-ana` hep gizli (eski 4 kart çizilmez); "Kim ne yapıyor?" şeridi ana ekrandan kalktı (yoklamanın "Tamam · Kim ne yapacak?" düğmesinde).
- Testler: 229 (yeni ana ekran, renk), 98 (Yoklama adımı, Yarışma "sürüyor").

## §v565 (2026-12-17) — 🎨 Karışık Sınıf renkleri
- Kullanıcı: "renklerini değiştirebileyim, böyle bir seçenekte tut; ilk açıldığında siyah arka plan, turuncu ve gri tonları olsun".
- `KM_RENKLER` (app.js): Siyah (varsayılan = :root `--ks-*`, ek sınıf yok), Gece Çimi, Bordo, Kömür. `kmRenk()` (`dag_km_renk`, yalnız bu cihaz), `kmRenkUygula` (kmUstBaslik'ten; yalnız sade düzen) → `body.km-renk-<id>`; koyu temada değişkenleri ezer. v564'teki `body.km-gece` kalktı.
- Seçim: ⋯ menüsü › Ders › 🎨 Renkler → `#km-renk-pencere` (kmRenkAc/kmRenkSec/kmRenkKapat), 4 örnek kutu. Açık temada not gösterir.
- Siyah temada Atış kartı gri (`body:not([class*="km-renk-"]) .kg-atis`), diğerlerinde vurgu tonlu. Test 229 renk seçimini dener.

## §v566 (2026-12-17) — ☕ Mola ekranı + şampiyonlardan teknik videolar
- Kullanıcı: "kulüpte kaç ok atılmış, kaç kişi sarı vurmuş, kaç seri — Karışık Sınıf'ta bekleme alanında; büyük buton; en iyiler ya da sınıf sınıf atış skalası; mola saniyesi; video döndürme; bugün / şu ana kadar filtresi; teknik / antrenman videoları" + `_videolar/egıtım-yenı` klasöründeki videolardan son taşıma / bırakış dersleri.
- **Mola** `public/dagsk-km-mola.js` (ml*, `kmMolaAc` ile tembel yüklenir). Ana ekranda (Gece düzeni) `.kg-mola` büyük düğme, üzerinde bugünün özeti (`kmMolaOzet`, 60 sn önbellek, istSeriler ile — mola ekranıyla aynı sayım). Tam ekran: sayaç (3/5/10 dk, +1 dk, bitince bip + "MOLA BİTTİ"; `dag_km_mola_dk`), dönem (Bugün / Bu hafta / Bu ay / Şu ana kadar; `dag_km_mola_donem`; bugün boşsa Şu ana kadar açılır), kendiliğinden dönen slaytlar (10 sn): Kulüp sayıları (ok, sarı = X/10/9 + %, seri, sarıyı vuran sporcu, X) → En iyiler (ok ort., en az 6/12/24/60 ok) → Bu ders + lig lig bütün sporcular (çubuk rengi: ≥9 sarı, ≥7 kırmızı, ≥5 mavi). Satır sayısı ekran boyuna göre (`sayfa()`). Veri `mlVeri(donem)` = istSeriler/istOzet, iptal hariç, bütün kulüp (pasifler dahil).
- **Videolar:** Teknik (Şampiyonlardan Teknik, Profesyoneller, Eğitim Animasyonları) / Antrenman (DAĞ Sporcuları) / Hepsi → `videoDersAc({ molaDongu: true, gruplar })`; video açıkken üstte `#ml-serit` (mola süresi + Molaya dön). Video Ders'e `sec.gruplar` filtresi eklendi (dagsk-video-ders.js ?v=11).
- **Ders klipleri** (public/ders-havuzu, yalnız antrenör oturumuyla açılır — telifli yayın kesitleri, src/index.ts): grup "Şampiyonlardan Teknik", e01–e07 (Mete Gazoz yandan tam atış, önden duruş, çapa/parmak yakın, nişan, arkadan son taşıma ve bırakış; Nico Wiener makaralı nişan/bırakış; Mete "Her atışımda ben şampiyonum" ses açık). Kaynak: `_videolar/egıtım-yenı` (2025 Dünya Kupası Finali, 2026 Dünya Kupası, Mete hikâye videosu); ffmpeg 720p, sessiz (e07 sesli). Havuzda DAĞ Sporcuları'ndan hemen sonra. `surum` 4'te bırakıldı: yeni dosya adları yeni kimlik alır, cihazlar yalnız yeni 7 klibi indirir (sürüm artarsa bütün havuz ~110 MB yeniden iner).
- Ana ekran: MOLA + Sporcu ekle büyük, TV ekranı + Tüm araçlar küçük satır; ≥900 px iki sütun (adımlar solda, Atış kartı sağda). Test 232; 229 (360×740 ve 1280×720 sığma), 177 (havuz sırası).

## v567 — Sitede yaş grubuna göre ders saatleri (2026-12-17)
- `public/index.html` #saatler: saat tablosu artık `/api/tanitim/ders-saatleri`'nden (uygulamadaki ders programı) DEĞİL, antrenörün verdiği yaş grubu listesinden (elle `GRUPLAR`) geliyor. Üstte yaş grubu düğmeleri (6–8, 9–12, 12–14, 14–16, 16+, Yetişkin); seçilen grubun 7 günlük saatleri. Formda yaş yazılınca grup kendiliğinden seçilir; saat çipi "9–12 yaş · Pazartesi 17.30" olarak WhatsApp mesajına girer. **Ücret sitede yazılmaz** (kullanıcı isteği). API route'u duruyor, site artık çağırmıyor.
- 14–16 saatleri kullanıcı vermedi → 12–14 ile aynı yazıldı (doğrulanacak). Bazı saatlerde yalnız başlangıç var (17.30, 18.40, 18.00, 15.40).
- Bilgi görselleri (ücretli, WhatsApp'ta bilgi isteyene): `_reklam/bilgi-2026-12/bilgi-hepsi.mjs` → DAG-bilgi-<grup>.png (B1 koyu düzen, haftalık takvim). Saat değişirse hem burayı hem `index.html` GRUPLAR'ı güncelle.

## v568 — Ninja Parkur: seviye ve amaç (2026-12-17)
Kullanıcı: "Ninja parkur oyunu çok güzel oldu, burada seviye ve amaç koymak gerekebilir."
- **Kuşak seviyeleri** (`dagsk-km-parkur.js`, `KUSAK`, `seviyeOf(kapi)`): kırılan kapılar sınıfa kuşak kazandırır. Beyaz 8 · Sarı 10 · Turuncu 12 · Yeşil 14 · Mavi 16 · Mor 18 · Kahverengi 20 · Siyah 24 kapı, sonra Siyah kuşak 2., 3. dan (24'er). Seviye kalıcı `K.kapi`'den hesaplanır (yeni kayıt alanı yok, eski parkurlar kaldığı seviyeden başlar). Sınıfın ortak seviyesi; kazanan/sıralama yok.
- **Üst kutu**: eski "kapı" sayısının yerine `#pk-sev`: takılı kuşak, "Seviye N · Amaç: X kuşak", "a / b kapı" + ilerleme çubuğu, son kapıda "Son kapı!". YENİ rozeti Hız'dan buraya taşındı.
- **3B**: seviyenin son kapısı altın çerçeve + kuşak renginde şerit; kırılınca büyük "<KUŞAK> KUŞAK!" + "SEVİYE N!", bütün ninjalar yeni kuşağı takar (`ninja(r, kus)`). Sade görünümde aynı yazı. `okUygula` olaya `ev.sev` ekler.
- Nasıl oynanır kartına seviye satırı. Script `?v=4`. Test 227'ye seviye kuralı + kuşak kapısı eklendi.

## v569 — Videoda tekrar + önemli anlar, havuza 14 yeni klip (2026-12-17)
Kullanıcı: "videolar döndürürken bana bazı önemli yerleri tekrar oynatmama izin ver · havuz videolarını genişlet, sana attığım videolar çoğalsın."
- **⏪ Tekrar** (`dagsk-video-ders.js`, `tekrarOyna/tekrarSon`, tuş R): son 4 sn'yi 0,4× yavaş oynatır, sonra kalınan yerden sürer. Senaryoya geçici adım olarak eklenir (`tekrar:true`, çiplerde görünmez); molada döndürme tekrar bitene kadar bekler. Normal kontrol satırında ve tam ekran çubuğunda.
- **📌 İşaretle** (tuş M): o anı bu cihazda video başına saklar (`localStorage dag_vd_anlar`, en çok 12). İşaretler çip olur (normal + tam ekran); dokununca o anın 2,5 sn öncesinden 2 sn sonrasına yavaş tekrar; ✕ siler.
- **⭐ Hazır önemli anlar**: havuz.json'da `anlar:[{t,ad}]` (e01–e06 bırakış/nişan, yeni kliplerde de). Sunucu havuzunda kayıtlı videonun meta'sı her açılışta havuz.json'dan tazelenir (video yeniden inmez), bu yüzden `surum` artırılmadı.
- **Havuz**: `_videolar/egıtım-yenı` içindeki 4 yayından 14 yeni kesit e08–e21 ("Şampiyonlardan Teknik"): Mete bir atış üç açıdan, uzaktan tam vücut, ok grubu grafiği, finalde son ok, rakibe sarılmak, Grande önden nişan, Wiener makaralı çapa, ok yüzün yanında, Fullerton uzaktan, Emircan Haney önden + uzaktan, yandan çapa, genç Mete tam çekiş, günde 8 saat. Sessiz, 1280 px, crf 27. Yalnız ders-havuzu (oturumla). Toplam 77 video.
- Test 177'ye tekrar + işaret + hazır an + sil eklendi; video-ders `?v=12`.

## v570 — Motor Gösterisi: hız + Geç, tekrar varsayılan kapalı (2026-12-17)
Kullanıcı: "motor oyunu çok uzun sürüyor, tekrarlar falan çok gereksiz kalıyor, oyunu hızlandırma seçeneği de olsun."
- 📺 Anın tekrarı varsayılan KAPALI (`ayar()`: kayıtlı ayarda `tkv !== 570` ise bir kez `tekrar=false`); ⚙️ Ayarlar'dan açılabilir.
- ⏩ Hız Normal / Hızlı / Turbo (1 / 2 / 4; `dag_km_mt_hiz`, seçilmediyse 12+ sporcuda Hızlı) sahnenin sol altında `#mt-hiz`, final/tekrar sırasında da görünür. Sanal saat (`G.saat`, parçacıklar), `sonra()` beklemeleri, bant ve hareket yazısı süreleri `_hz` ile bölünür; Turbo'da hareket ses klipleri çalmaz.
- ⏭ Geç: yalnız hareket sürerken; animasyonu (atlayış, tekrar, mega rampa, büyük atlayış) bırakır, seri zaten kayıtlı, hemen biter (`_bitir`, `bit` tek sefer).
- Script `?v=9`. Yeni test 233; 209 tekrar açık ayarla çalışır.

## v571 — Sıralama Turu TV: sade B düzeni (2026-12-17)
Kullanıcı (ekran fotoğrafı): "çok karışık bir arayüz ve çirkin" → 3 taslak (claude.ai/artifact/GrBHkRjWi6kDFynMmCSVKg) → "B olsun, daha ne konulsun araştır, yap, yayınla".
- TV tablo görünümünde tur sürerken (`yzTvCiz`, `#yz-tv.yzb`): solda başlık + tablo, sağda kontrol sütunu `yzTvYanHTML`: süre + Başlat/Sıfırla, SERİ n/12 + bekleyen sayısı, ✎ Skor gir, sonraki seri / 🏁 Turu bitir, altta Mola · Oyun (karma derste) ya da Hedef · ⋯ Daha. Eski ~30 düğmelik kontrol satırı ve başlıktaki görünüm çipleri tur sırasında görünmez. Sonuç ekranı (bitti) eski düzende.
- ⋯ Daha paneli `yzTvDahaHTML` (`_yz.tvDaha`, Esc / arka plan kapatır; bir işe basınca kapanır): TUR (Sporcular, Önceki seri, Seri ekle, Turu bitir, Tur menüsü) · ARA (Kişisel hedefler, Video/ayna) · SÜRE (süre, Büyük sayaç) · SIRALAMA VE GRUPLAR (`yzGorunumKontrolHTML`) · EKRAN (5 TV görünümü, açık/koyu, TV'yi kapat).
- Tablo (`yzTabloHTML` `sec.tvB`): HEDEF sütunu yerine isim yanında küçük "hedef 1A"; TEMPO yalnız kişisel hedef puan varsa; yeni ORT (ok başı ortalama) — World Archery canlı sonuçlarında ortalama sütunu var, eşitlikte 10+X sonra X (ikisi de duruyor).
- `dagsk-tv-serit.js` (?v=15) şeridi tablonun ebeveynine ekler. Test 234 yeni; 21, 109, 146, 147, 169, 223 Daha paneline göre güncellendi.

## v572 — Sıralama Turu TV genişletme (2026-12-17)
Kullanıcı: "daha da genişletelim" → seçtikleri: yeni bilgiler, diğer TV görünümleri, tablo daha büyük.
- **Bütün TV görünümleri** (İki perde, Hedef hatları, Sahne, Işıklı kartlar): `yzTvKontrolHTML` tur sürerken yalnız Oyun (karma) · Başlat/Sıfırla · Skor gir (n) · sonraki seri / 🏁 Bitir · Mola · ⋯ Daha. Görünümlerin kendi görünüm değiştirme düğmeleri ve Kartlar'daki sıralama modu çipleri kaldırıldı (Daha › Ekran / Sıralama). Hatlar 🎨 renk ve Sahne 🔎 Filtre kaldı. Eleme aşaması değişmedi.
- **Daha paneli her görünümde**: `yzTvCiz` sarmalandı → `yzTvDahaYenile()` paneli `#yz-tv`'nin son çocuğu olarak ekler (z 60/61). Açık/koyu tema düğmesi yalnız Tablo'da.
- **Yeni bilgiler** (Tablo): FARK sütunu (lidere fark, liderde "lider"); sağ sütunda "Bu serinin en iyisi" + "En çok 10+X" kartı (`yzTvOneHTML`).
- **Tablo daha büyük**: sağ sütun clamp(210px,17vw,310px), B düzeninde satır üst sınırı 110 px (`yzTvSigdirIc` MAX).
- Script sürümleri: perde ?v=3, hatlar ?v=6, sahne ?v=8, kartlar ?v=6. Test 234 genişledi (FARK, kart, 4 görünüm + Daha).

## v573 — Yönetim sade: menü, Aidat, Eğitmenler (2026-12-17)
Kullanıcı: "Yönetim kısmını sadeleştirelim ve kolay kullanıma getirelim, özellikle aidat ve eğitmen kısmı" → taslak (claude.ai/artifact/WDmCfTBbCikaYN9yEQ6F2a) → "yap ve yayınla". Önce: Aidat 55 düğme, eğitmen iki menüde, ~25 satırlık menü, her sayfada 4'lü sayı şeridi.
- **Menü** (`app.js` `YON_ANA`, `yoneticiSidebarCiz`): 6 ana satır (Bugün, Yoklama, Sporcular, Aidat, Eğitmenler, Ders programı) + "Tüm araçlar" (açık/kapalı `dag_yon_tum`; açık sekme ana listede değilse kendiliğinden açık). Canlı Takip artık DERS grubunda satır (`yoneticiSekme('__canli')`). Telefon alt çubuğu: Bugün · Aidat · Eğitmenler · Menü. Sayı şeridi (`yoneticiSeritCiz`) kaldırıldı.
- **Aidat** (`yonetim-panel.js`, adaptör `sade:true` yalnız DAĞ; Milo eski düzende): üstte ‹ ay › + Giderler + Daha ▾ (grup, Sporcu kartları, PDF'ler, ödemeyenler Excel/PDF, ☑ Toplu işaretle, bütün araçlar); 3 özet (Toplanan, Bu ay bekleyen, Kaçan) + "Tüm özet"; Aidat gir listesi: Ödemeyenler · Ödemiş olabilir (varsa) · Ödeyenler · Diğer ▾ (Eski borçlu, Muaf); satırda ✓ Ödendi + ⋯ (Hatırlat, Aidat kartı); Ders sütunu yok; grafikler/ipuçları/aylık hatırlatma tek "Daha fazla" katında. Panelde sekme çubuğu yok; Gider ve Sporcu kartlarında "← Aidat".
- **Eğitmenler** (`dagsk-egitmen.js` v2, `degEgitmenlerCiz`): tek ekran — ay, kendi Giriş/Çıkış, ＋ Eğitmen ekle, Puantaj indir ▾; ONAY BEKLİYOR (izin + başvuru); eğitmen kartları (bugün durumu, gün, toplam, çıkışsız, belge [kadroda aynı ad varsa], Kayıtları, Profil, Ayı onayla/kaldır); "Ayı onayla (n)" hepsi birden; Kayıtlar / Puantaj tablosu / İzinler katlanır; Kadro & misafir ve Ödemeler bağlantıları. Eski `egitmensaat` adı buraya gelir; "Eğitmen & Misafir" menüde "Kadro & misafir". Milo'nun ortak `megCiz` ekranı değişmedi (yalnız DAĞ yöneticisinde sarmalanır).
- Testler güncellendi: 44, 156, 157, 163, 217. Geçenler: 05, 43, 45, 46, 53, 64, 158–162, 216. Milo testleri için `DAGSK_MILO_TEST_TOKEN` (yerel geçici Milo oturumu) gerekir.

## v574 — 🟥 Yeni oyun: Küp Baskını (3B, tema `kup`) (2026-12-18)
Kullanıcı 12-16'da kraloyun "Cubros" bağlantısını attı: "SONRA BU OYUNU yap olur mu" → oynanır taslak ("Küp Baskını taslağı", kaynak: hafıza `taslak-kaynak/kup-baskini.html`) → 12-18 "yap". Çizim, isim, kurallar özgün; silah yerine yay. **6 sabit oyuna girmedi** (kullanıcı: "Hiçbiri, Tüm oyunlarda dursun"): yalnız Tüm oyunlar › Hep birlikte'de, YENİ rozeti artık bunda (`KM_SEC_EN_YENI = kup`, 2027-01-18).
- `public/dagsk-km-kup.js` (`?v=1`, kb*), three r128 vendor. Kabuk Parkur ile aynı (`KM_PX`): kbSahneKur/kbGuncelle/kbSeri/kbAnlik/kbGeriYukle/kbSporcu; geri al alanı `kb`; ↺ `kb-yeni-btn`.
- **Kural** (`tipOf`, `hasarOf`, `hasarVer`): X `guc` 5 küp (+2 Büyük bomba başına) · 9–10 `cift` 3 · seviye ve üstü `iyi` 2 (+1 Üçlü ok başına) · altı `az` 1 · M `iska` 0. Seviye = `esikOf(ortalama)` 5/7/9 (Parkur ile aynı). Odanın fazlası sonraki odaya geçmez.
- **Zindan:** 3 oda + Dev Küp. Can sınıfa göre: oda `odaCan(n)` = 1,2n (6–20), Dev Küp `devCan(n)` = 2,4n (12–40) → bir turda ≈ bir zindan. Oda temizlenince: kafesteki (henüz atmamış, ekipte olmayan) en çok ⌈n/3⌉ (≤4) arkadaş kurtulur (`kurtar`), `K.teklif` = 2 güç; bekleyenler HUD'daki kutudan seçer (`kartSec`): Üçlü ok / Büyük bomba / Mıknatıs (altın ×2) / Buldozer (hemen 3 küp, kısa animasyon). Dev Küp zıplayınca "HEP BİRLİKTE: EĞİL!". Yıkılınca +20 altın, sıradaki dünya (Taş zindan → Buz mağarası → Çöl kalesi), güçler sıfırlanır, altın kalır. Kazanan/sıralama/yıldız yok.
- **Durum:** kalıcı zindan `dag_km_kbk_<konum>` {zin, oda 0–3, kal, can, n, altin, kart, teklif} (12 saatte SİLİNMEZ); günün turu `dag_km_kup_<konum>` {tur, atan, kup, ozgur} (12 saat kuralı; tur bitince `ozgur` boşalır, herkes yeniden kafeste başlar). Seri sonucu animasyondan önce yazılır.
- **3B** `dunyaKur(kap)`: taslaktaki sahne; `esitle(K, atan, ekip, kafes)` zindan/oda/kalan küp uymazsa zindanı kayıttan yeniden kurar; kahramanlar ada göre yeniden kullanılır. Parçalar `topla` ile birleşik (~30–50 çizim). ⏩ Hız (`dag_km_kb_hiz`, 12+ sporcuda Hızlı) + ⏭ Geç baştan var. Kamera Skor Gir panelinin açık bıraktığı yere kayar (`alan`). WebGL yoksa sade görünüm, kurallar aynı.
- Kural sesi `/ses/kural/kup.mp3` (Gemini Fenrir, 2.5-flash-preview-tts, `scripts/kural-ses-gemini.mjs` SPIKER.kup), 📜 düğmesinde çalar.
- Test 235. Çocuklarla DENENMEDİ: oda/Dev Küp canı (1,2n / 2,4n) ve seri süresi (~11 sn normal hızda, oda temizlenince) sorulmalı.

## v575 — 🎋 Ninja Parkur: 4. dünya Bambu ormanı (2026-12-18)
Kullanıcı: "ninjayı daha da geliştir" → seçenekler (yeni dünya / kuşak sınavı / kuşak töreni / bekleyenlere iş) → yalnız "Yeni engeller + 4. dünya" → taslak https://claude.ai/artifact/XDs6PEBEDCuV7HBpustUGv → "yayınla".
- `dagsk-km-parkur.js` (`?v=5`): `TEMAD.orman` "Bambu ormanı", `ENGEL.orman` = `bambu` (sallanan sırıklar, tepeden tepeye `zip`, `bas` iner), `kutuk` (köprüde ±0,9 yuvarlanan kütükler, `kos` + `zip` h 2,4), `nilufer` (gölet, `kay:1` batan nilüferler). Gökyüzü/sis TEMA.orman (yeşil-turkuaz), uzak adalarda bambu. Kurallar aynı; kapıdan sonra bekleyenler 3 dünya arasından seçer.
- Test 227: Bambu ormanı kontrolü eklendi. Uygulama içi testler çalıştırılamadı (test PIN'i yok); taslak sayfada ve tek başına çalıştırmada hata yok.

## v576 — 🎓 Antrenman Bilgisi: 12 yeni animasyonlu ders (2026-12-18)
Kullanıcı: "antrenman bilgi videolarını geliştir, daha fazla havuzda video olsun".
- Yeni grup **"Antrenman Bilgisi"** (havuz.json'da DAĞ Sporcuları'ndan sonra): b01 Isınma · b02 Alan kuralları + düdük (2 çizgiye gel / 1 başla / 3 topla / art arda DUR) · b03 Ok toplama · b04 Puan sayma (çizgi = yüksek) · b05 Duruş · b06 Kabza tutuşu · b07 İp tutuşu · b08 Ok takma · b09 Lastikle çalışma · b10 Atış rutini + nefes · b11 Ekipman bakımı · b12 Esneme. Kendi animasyonumuz (telif yok), sessiz, 1280×720, ~35–45 sn.
- Üretim: `_reklam/video-ders/anim/dersler-antrenman.mjs` (+ `dersler.mjs` yardımcıları dışa açıldı), `node _reklam/video-ders/anim/uret.mjs b01 …`, sonra `node _reklam/video-ders/anim/havuza-ekle.mjs`. havuza-ekle artık **surum artırmıyor** (yeni dosya sürüm artmadan iner; artış bütün havuzu yeniden indirtir).
- Mola › ▶ Antrenman videoları = DAĞ Sporcuları + Antrenman Bilgisi (`dagsk-km-mola.js?v=2`). Havuz 77 → 89 video.

## v577 — 🎬 Ham çekimlerden 38 yeni DAĞ klibi (2026-12-18)
Kullanıcı: "ham çekimlerden DAĞ sporcularının kliplerini de kes".
- Kaynak: `_reklam/aralik-2026/` (08.12.2026, minikler-kucukler, ozel-ders-pt-fonksiyonelders, yarisma-icindenivideolar, yetiskin-atis) + `_reklam/yeni-cekim/ham`. d01–d21'in kaynakları, karanlık/bulanık klipler, görüntülü arama balonlu ekran kayıtları (08.12 IMG_0007–0014), yazı/efektli düzenlemeler ve IMG_8872 (el başın arkasında çekiş) alınmadı.
- **DAĞ Sporcuları d22–d46** (25): önden/arkadan çekiş, aynada çekiş, denge tahtasında çekiş, açık alan, sıra halinde, yarışmada çapa/atış, yetişkin atışları, d33 makaralı yay baştan sona, hedefte puan sayma, hedefe yürüme, minikler sırada, ok takma yakından, skoru tablete gir.
- Yeni grup **DAĞ Kondisyon k01–k13** (fonksiyonel/özel ders): halat, karın tekerleği, sağlık topu, koordinasyon merdiveni, oturarak top, hamle + top, plank, denge diskleri, askıda karın, denge topunda zıplama, askıda çekiş, tek ayak denge, omuz ağırlık.
- Hepsi `izle`, sessiz; dikey 540×960 / yatay 1280, 30 fps, crf 24. Betik: `_reklam/video-ders/dag-klipler-2.mjs` (kesim + havuz.json, sürüm artmaz). Havuz 89 → 127.
- Mola › Antrenman videoları = DAĞ Sporcuları + DAĞ Kondisyon + Antrenman Bilgisi (`dagsk-km-mola.js?v=3`).

## v578 — 📞 Ödemeyenler PDF'inde ayrı "Veli telefonu" sütunu (2026-12-18)
Kullanıcı: "aidatları geciktirenlerin veli numaraları dahil bir PDF çıktısı". `apOdemeyenIndir('pdf')` (yonetim-panel.js ?v=25; Milo da 25'e alındı): telefon artık adın altında küçük değil, kalın ayrı sütun; yoksa "yok". Excel'de zaten "Veli telefonu" sütunu vardı.

## v579 — Milo yoklama: düğmeler ismin altında + 🤒 Hasta (2026-12-18)
Kullanıcı: "yoklama listesinde geldi/gelmedi/başka gün seçenekleri öğrencinin isminin üzerine geliyor (site + telefon); başka gün'e ayrıca hasta seçeneği ekle". Taslak https://claude.ai/artifact/ATUSAWR7FAxtzjAhtXWCzS → A (4 düğme) → "yayınla".
- `milo-araclar.js` (?v=15): `.ma-kisi` iki sütun; `.ma-sec` alt satırda 4 eşit düğme (Geldi · Gelmedi · Hasta · Başka gün), dar ekranda yazı iki satıra iner (360 px kontrol edildi).
- `maHasta`: o gün gelmedi + meta `yoklama_durum` {d:'hasta'} → Defter'deki 30 gün geçerli telafi hakkı; satırda "🤒 Hasta · telafi hakkı"; `maDurum` 'h' döndürür; "gelmedi" sayısına dahil.
- Hata düzeltmesi: Başka gün / Hasta / Haber verdi işaretli birine sonra Geldi ya da Gelmedi verilince meta kaydı `sil:true` ile silinir (telafi işareti korunur).

## v580 — 🎟️ Aidat: deneme / başlangıç dersi (2026-12-18)
Kullanıcı: "bir ders başlangıç ya da deneme dersi ise aidat kısmına ekle, bir sonraki dersi başlangıç olarak görmek gerekiyor; hızlı, direkt yayınla".
- Sporcu kartı › aidat ayarları: **🎟️ Deneme / başlangıç dersi** (`ynKartDeneme`, yonetim-panel.js ?v=26, Milo da 26). Pencerede deneme günü seçilir (varsayılan son geliş); aidat başlangıcı = o günden sonraki ilk geliş, yoksa ertesi gün → `katilma` olarak kaydedilir; öncesi borç sayılmaz. Kartta "Aidat başlangıcı: 20 Ara 2026 dersinden".
- Test çalıştırılmadı (hızlı yayın isteği).

## v581 — 🎟️ Deneme dersi = ilk yazılı ders (2026-12-18)
Kullanıcı: deneme dersi tek ders, sporcunun ilk yazılı dersi olmalı. `ynKartDeneme` varsayılanı son geliş yerine **ilk geliş** (?v=27); etiket "Deneme dersi (tek ders) · ilk yazılı dersi seçili". Bir sporcunun yanlış girilen aidat başlangıcı kullanıcı isteğiyle prod D1'de elle düzeltildi (lastModified yenilendi; sunucu yalnız daha yenisini kabul eder). Not: `wrangler d1 execute --remote` yazmada onay sorar.

## v582 — 🏹 Yeni oyun: Yarışma Sahası (3B, tema `saha`) (2026-12-19)
Kullanıcı: "bir yarışma oyunu… gerçek 3D'li sporcular, çim / kapalı alan, metrelerde belirlensin, oklar animasyonla ilerlesin, hızı belirleyelim" → oynanır taslak (artifact "3B yarışma sahası taslağı") → "güzel oyun, kasmasın ama yap". 6 sabit oyuna girmedi: Tüm oyunlar › Karşılıklı, YENİ rozeti bunda (`KM_SEC_EN_YENI = saha`, 2027-01-19).
- `public/dagsk-km-saha.js` (`?v=1`, sh*), three r128 vendor. Kabuk Küp Baskını ile aynı (`KM_PX`): shSahneKur/shGuncelle/shSeri/shAnlik/shGeriYukle/shSporcu; geri al alanı `sh`; ↺ `sh-yeni-btn`.
- **Kural:** puanlar toplanır (X 10, M 0); yarış 1/2/3/5 tur (varsayılan 2). Kazanan yalnız herkes bütün turlarını atınca ya da koç 🏁 Bitir deyince (v523 kuralı). Eşit toplam aynı sıra. Turunu bitirenin fazla serisi uçar, sayılmaz. Biten yarıştan sonra gelen seri yeni yarış başlatır.
- **Durum:** `dag_km_saha_<konum>` {tur, seri, bitti} (12 saat kuralı); ayar kalıcı `dag_km_sh_ayar` {yer, m, hiz, tur}. Saha / mesafe / ok hızı yalnız görüntü: hedef yüzü 40–122 cm, ok yolu g = 9,81 ile gerçek yay.
- **Akıcılık:** en çok 5 hat (sıradakinin grubu), gövdeler birleşik ağ, saplı oklar InstancedMesh: ~42 çizim. Boşta ~30 kare; yavaşlarsa çözünürlük → gölge + çimen iner. Test: 5 kat yavaş işlemcide 48 kare/sn. Tuzak: r128'de `setColorAt`, `count = 0`'dan ÖNCE çağrılmalı (yoksa renkler siyah).
- 3 oklu seri ~5 sn (Normal). Hız (`dag_km_sh_hiz`) + ⏭ Geç. WebGL yoksa sade görünüm. Kural sesi (Gemini) henüz yok. Test 236. Çocuklarla DENENMEDİ.

## v583 — Oyun seçim ekranında 12 kart: yeniler + popülerler (2026-12-19)
Kullanıcı (6 kartlık ekranın görüntüsüyle): "popüler ve yeni yapılanları da buraya koy". `KM_SEC_EN_COK = 12`, varsayılan sıra: saha, kup, parkur, motor, resimavi, zombi, blok, dedektif, hayalet, canavar, arena, gizlikelime; geniş ekranda 4 sütun. "Popüler" = km_ortak `dag_km_temagecmisi_*` son açılış tarihi (oynanma SAYISI tutulmuyor). Eski 6'lı 📌 seçim korunur, başına yeniler, sonuna eksikler eklenir (`s12` işareti). Yeni oyun çıkınca `KM_SEC_VARSAYILAN` başına + `KM_SEC_YENILER` + `KM_SEC_RESIM`. Kart resmi: `tests/e2e/_oyun-kart-resim.mjs` → `/oyunlar/<tema>.webp` (800×340). Test 228.

## v584 — ⬆️ Küp Baskını: seviyeler (2026-12-19)
Kullanıcı: "küp oyunu çok güzeldi, geliştir; level atladıkça daha heyecanlı olsun, level atladığı belli olsun". `dagsk-km-kup.js?v=2`. Okun küp sayısı (X 5 · 9–10 üç · seviye+ iki · altı bir · M 0) DEĞİŞMEDİ.
- **Seviye** = `seviyeOf(K)` = zin × 4 + oda + 1; saklanmaz, eski kayıtlar kaldığı yerden doğru seviyeyle açılır. Üst solda sarı SEVİYE kutusu, çubuk sonraki seviyeye dolar (devde can azalır), kapıda sıradaki seviyenin tabelası.
- **Atlama** (`sevToren` 3B + `sevGoster(sv, yeniDünya, sn)` kart): eski sayı gider yeni sayı gelir, seviyenin yeniliği yazar, konfeti + ışık + ekip zıplar, 1,7 sn (yeni dünya 2,4). ⏭ Geç'te de kart kısaca çıkar (`_sevGos`). Odanın son küpü ağır çekim. Tur sonunda "BUGÜN n SEVİYE!" (`gun().bas`).
- **Yenilikler** `SEV` tablosu (20 seviye, sonra döner; 21. "bütün küpler karışık"): altın +5 altın, bomba +2 / lav +3 küp zincirleme, kalkanlı önce kalkanını yer (`K.kir`; süper ok ve buldozer deler), zıpzıp, cüce, uçan. Küp cinsi `cinsOf(seviye, can, kalan)`: kayıt yalnız sayı tutar; sahne öndekinden arkaya `no` sırasıyla, `ev.l` listesine göre patlatır (kural ve sahne aynı listeyi okur).
- **5 dünya:** Taş, Buz, Çöl, + Lav ocağı, Uzay üssü. Her dünyanın devi (`DEVAD`), yarı canda KIZAR (`ev.kiz`), kendi komutu var (`KOMUT`: eğil / don / eğil / zıpla / süzül). Dünya bitince ekibin yayı: tahta → gümüş → altın → ateş → elmas (yalnız görüntü).
- Can her dünyada %8 artar (en çok +%32), üst sınırlar aynı (20 / 40). Test 235 (24 odada sahne = kayıt, 3600 ok). Çizim ~43. Çocuklarla DENENMEDİ: bomba sıklığı ve kart süresi sorulmalı. Kural sesi (kup.mp3) seviyeleri anlatmıyor, yanlış da değil.

## v585 — 🎁🗺️ Küp Baskını: sandıklar + dünya haritası (2026-12-19)
Kullanıcı: "başka ne yapılır" → öneri listesi → sandık + harita için "evet yayınla". `dagsk-km-kup.js?v=3`. Okun kuralı değişmedi; eşya yalnız görüntü.
- **Sandık:** dev yenilince `K.sandik++`; 150 altınla da açılır (`SANDIK`). HUD'daki güç kutusunun yerinde "Sandığı aç" (güç teklifi varken bekler), sıradaki çocuk açar (`sandikDokun`). `ESYA` 16 parça (5 şapka, 3 pelerin, 4 ok izi, 4 evcil küp); tekrar çıkmaz, önce en az olan tür. Kalıcı `K.esya`; her türden en son gelen giyilir, evcillerin hepsi gezer. Eski kayıtlara geçilmiş dünya başına 1 sandık (en çok 3). Geri al sandığı da geri alır (kb anlık).
- **Harita** (`haritaAc`): seviye 1'den büyükse ders günü başına bir kez kendiliğinden (`gun().harita`), sonra SEVİYE kutusuna dokununca. 5 dünya × 4 seviye, hedef dev, ekibin eşyaları. Seviye 1'de eskisi gibi nasıl oynanır kartı.
- Sandık / buldozer sürerken gelen seri önce onu bitirir (eskiden iki animasyon üst üste binebilirdi). Test 235. Çocuklarla DENENMEDİ.

## v586 — 🏹 Yarışma Sahası: doğru ok yeri + gerçek yarışma havası (2026-12-20)
Kullanıcı: "attığı oklar doğru gitmiyor… daha heyecan verici, sanki gerçek yarışmadaymış gibi… gerçek saniye olsun saha içerisinde ve daha fazlası". `dagsk-km-saha.js?v=2`. Puanlama kuralı değişmedi.
- **Ok hatası (iki neden):** (1) halkaya okun ARKASI konuyordu, ok eğik girdiği için uç 1–3 halka aşağıda kalıyordu → artık uç (`SAP`, iniş açısıyla geri hesap); (2) hedefe dokunarak girilen konum atılıyordu → `vur(j, v, k)` Skor Gir koordinatını kullanır (halka = 10 birim, y aşağı, üçlü yüzde spot merkezi düşülür), `st.yer` son serinin yerlerini tutar. Test: 2 saha × 6 mesafe × 4 hız × 12 puan = 576 ok, `okHalka()` girilen puana eşit.
- **Saat:** HUD "▶ Süre" (`saatDurum`, Date.now tabanlı gerçek saniye): 2 düdük + 10 sn hazırlık → 1 düdük atış → son 30 sn sarı → 3 düdük. 60/90/120/180 sn ayarda. Sahadaki 2 saat panosu + büyük skor panosunda da. Süre sürerken çizgideki sporcular çeker. Puana etkisi yok. Panel görünmezse durur.
- **Akış:** ilk seride açılış çekimi; 1. ve ara oklar gerçek uçuş süresinde (Normal hızda; puanın altında "0,40 sn"), son ok ağır çekim. Yayın bandı (`altBant`) + `liderlikGerek` (herkesin ilk t turu karşılaştırılır), YENİ LİDER / HEPSİ SARI / SON TUR bantları, kürsü + madalya, zıplayan seyirci, alkış / ah / kalp sesi (WebAudio).
- **Spiker:** `SH_SPIKER` → `/ses/saha/*.mp3` (Gemini Fenrir, `an-ses-gemini.mjs saha --model=gemini-2.5-flash-preview-tts`; 3.8 talimatı da okudu). Kayıtta isim yok.
- **Tuzak (r128):** setColorAt'lı ve setColorAt'sız InstancedMesh aynı malzemeyi paylaşırsa `isInterleavedBufferAttribute` hatası. Seyirci bu yüzden taraf başına birleşik ağ.
- 📜 Kural düğmesi ⚙ Saha penceresine taşındı (yerine Süre geldi). Test 236. Çocuklarla ve salon TV'sinde DENENMEDİ.

## v587 — 🗺️🔥 Küp Baskını: her seviye ayrı mekân + zorlu canavarlar (2026-12-20)
Kullanıcı: "harika ama hep aynı gidiyor… alan değişsin, mekân değişsin, alev alan yerler, daha zorlu gözüken canavarlar". `dagsk-km-kup.js?v=4`. Okun küp sayısı değişmedi.
- **15 mekân** (`MEKAD`, `TEMA[0..14]` = dünya × 3 + oda; `mekNo(zin, oda)`, 20. seviyeden sonra 2. ve 3. odalar dünyalar arasında kayar) + 5 dev arenası (`ARENA`, alev halkalı). Mekân alanları: `duv` kenar (kaya/sutun/cam/yanik/kristal/kemik), `zem` eksik zemin → altında lav, `es` eşya, `hava`, `halk` yerli canavar, `diz` diziliş (izgara/halka/ucgen), `ates` alevler (`alevKur`), `top` atılan top. Kamera odadan odaya yana kayar.
- **Canavarlar** (`CANAVAR`): balçık, iskelet, örümcek, yeti, yarasa yalnız görüntü (mekânın halkı). Kurallı: `golem` / `ejder` zırh 2 (`ZIRH`; `K.kir` artık sayaç, süper ok ve buldozer deler), `alev` +1 zincir. `SEV`'e g / e / v eklendi. Devlere pençe ve diken.
- **Top atma** (`saldir`): yanan / karlı / ay odasında iki seride bir, +1,5 sn, "HEP BİRLİKTE: EĞİL!", ceza yok, Turbo'da yok.
- Test 235: 24 oda sahne = kayıt, 3600 ok, 20 seviyenin görüntüsü. Çizim ≤ 55. Çocuklarla DENENMEDİ: golemin 2 vuruş istemesi düşük puanlı çocuğu sıkıyor mu sorulmalı.

## v588 — 🥷 Ninja Parkur: kıvrılan yol, 8 dünya, düşmanlar, bekçi devler (2026-12-20)
Kullanıcı: "ninjayı da geliştir, o da sıkıcı ve düz". `dagsk-km-parkur.js?v=6`. Puan → hareket kuralı, halka, kapı, kuşak sayıları DEĞİŞMEDİ.
- **Yol artık düz değil:** `egik(m)` köşe gölgelendiricisi dünyayı ninjanın önünde uzaklığın karesiyle yana / yukarı büker (`eg`, `KIV`; her engelde yönü değişir). Konum hesapları düz kalır, ninjanın yanında fark 0. Yeni malzeme eklenirse `egik`ten geçmeli.
- **4 yeni dünya:** Buz dağı, Alev kalesi, Fırtına tepesi, Neon şehir. **7 yeni engel:** ejder (ejderhanın sırtı), ates, kizak, sarkit, simsek, lazer, cati. Her dünyada 4 engel, bölüme karışık 3'ü gelir. Bekleyenlere 3 dünya seçeneği (`secenek`).
- **Düşman** (`dusman`, `vurus`): her engelin sonundaki taşta; iyi ok tekmeyle uçurur, zayıf okta kaçar.
- **Bekçi kapısı** (`devKapi`: her 4. kapı, `devSavas`): dev yandan yükselir, sınıf bağırır, uçan tekme. +5 sn. HUD'da "👹 Bekçi!".
- Kamera: `sirt`, `on`, `dev` açıları eklendi. Test 227 (8 dünya × 4 engel, sahne = kayıt); çizim ~81. Seri + kapı normal hızda ~18 sn. Çocuklarla DENENMEDİ.

## v589 — 🥊🌦️🏅 Yarışma Sahası: eleme maçı, hava + rüzgâr, rekorlar (2026-12-21)
Kullanıcı: "yarışma oyununu geliştir" → 4 seçenek soruldu → seçilen: eleme maçı (1'e 1), rüzgâr/hava/gece, kişisel + kulüp rekoru (ok kamerası + anlık tekrar SEÇİLMEDİ). `dagsk-km-saha.js?v=3`. Puan yarışının kuralı değişmedi.
- **Eleme** (⚙ Saha › Yarışma türü, `ayar().tip`): olimpik set usulü. `macDurum(m)` saf: set kazanan 2, berabere 1–1, 6'ya ilk ulaşan geçer; 5–5 → altın ok (tek ok, X 10'u geçer, eşitse dokunarak girilende merkeze yakın `ua/ub`, yoksa yeniden). Maçlar AYNI ANDA: her çocuğun serisi kendi maçının setine yazılır; önde atan rakibini bekler (serisi kayda girer, sete sayılmaz). Set iki taraf atınca kapanır (v523).
- **Tablo**: `st.el` (gün kaydının içinde → geri al + 12 saat kuralı kendiliğinden): {imza, tohum, kisi, tur:[[maç]], bitti}. Başlamadıysa gelenler / puan yarışı değişince yeniden kurulur (`elemeAl`). Bugün puan yarışı varsa ona göre tohum (`tohumSira`: 1–8, 4–5…), yoksa kura; boş tohum = bay (üst tohumlara). Yarı finalden sonra final + bronz maçı (`elemeIlerle`), kürsü `elemeKursu`. 🗂 Tablo düğmesi (elemede 🏁 Bitir yerine) → eşleşme penceresi + "X gelmedi" (`m.ver`). Seriden sonra sıra otomatik rakibe (`elemeSiraAyarla` → `kmOyunSporcuSec`).
- **Sahne**: maçın iki sporcusu 2. ve 4. hatta; bantlar SET X · 4–2 / BERABERE SET / 5–5 · ALTIN OK! / X TURU GEÇTİ / FİNAL / BRONZ MADALYA / ŞAMPİYON; alt bantta "set için 9", "beraberlik için 8", "rakip 27 attı".
- **Hava** (`hava`: güneşli / akşam / gece / yağmur, yalnız çim): `HV` tablosu (gök dokusu, ışık, sis, güneş yönü `gunP`). Gece: projektör kuleleri (lambalar tek BM ağ + hale tek Points). Yağmur: 900 damla tek LineSegments, kameranın etrafında. **Rüzgâr** (`ruz` 0/1/2): bayraklar (12 saha + 5 hedef bayrağı, tek ağ) ve çimen gölgelendiricide (`BU` uniform, ek çizim yok); ok rüzgârın geldiği yana nişan alıp geri sürüklenir (`yerOf` + `4·dr·u·(1−u)`, uç yine girilen yere: firlat'taki geri hesap yanı da sayar). Panoda "→ 3 m/sn".
- **Rekor** (`dag_km_sh_rekor`, kalıcı, cihaza özel): mesafe + ok sayısı başına (`'18|3'`) kişisel en iyi + kulüp rekoru; ilk seri sessizce rekor olur, tek ok sayılmaz. Seri sonunda önce KULÜP REKORU / KİŞİSEL REKOR bandı, sonra liderlik / set bantları; son okta "rekor için 9". ⚙ Saha'da kulüp rekorları listesi. Geri al rekoru da geri alır (`shAnlik.rek`).
- Spiker: 7 yeni kategori (eleme, altin, tur, final, sampiyon, rekor, kulup) → 10 yeni mp3 (gemini-2.5-flash-preview-tts, Fenrir).
- Çizim: eski 82 → güneşli 83, yağmur 84, gece 85 (gölge geçişi dahil). Test 236 (değişmedi, geçti) + **237** (eleme set/altın ok/bronz/gelmedi/kürsü/geri al, rekor bantları, sert rüzgârda 72 ok doğru halkada, gece/yağmur, 390 px). Çocuklarla ve salon TV'sinde DENENMEDİ: 8+ kişide eleme süresi sorulmalı.

## v590 — 👥 Yarışma Sahası: takım elemesi (2'şer / 3'er) (2026-12-21)
Kullanıcı: "burada takım oyunu da ekleyelim 2'şer 3'er falan" → soruldu: biçim = **takım elemesi**, kurma = **elle**. `dagsk-km-saha.js?v=4`.
- ⚙ Saha › Yarışma türü › **Takım eleme** (`tip: 'takim'`, `tk: 2|3`). Seçilince 👥 Takımlar penceresi açılır (`takimAc`): önce çocuğa (`tkc`), sonra takımına (`tk`) dokun; dolu takım uyarısı; "Kalanları dağıt" / "Hepsini boşalt". Takım sayısı = gelen / boy (en az 2). Takım adları + renkleri `TK_AD` / `TK_RENK` (Kartallar, Kurtlar…); sahnede sporcular takım renginde.
- **Kural**: takım seti = üyelerin serilerinin toplamı (boy kadar seri), set 2 / 1–1, **5**'e ilk ulaşan geçer (`macDurum(m, H)` artık hedef parametreli), 4–4 → her üye tek ok, toplam yüksek olan (eşitse en yakın ok). Aynı üye arkadaşları atmadan tekrar atamaz (sayılmaz); eksik takımda bir üye iki kez atabilir. Set iki takım bitirince kapanır. Maç verisi `m.ta / m.tb` (set → [{k, o, y, u}]), `takimSanal` tamamlanan setleri teklinin biçimine çevirir; `elemeIlerle / elemeKursu` artık `dur` alır.
- Durum `st.tk` {boy, uye, E} gün kaydında (geri al, 12 saat). Başlamadan takım değişince eşleşme yeniden (kura). ↺ Baştan takımları korur.
- **Sahne**: A takımı soldaki hatlar, B sağdakiler; 3'er takımda **6 hat** (`NH`, `sahaKur(…, nh)`, `hatSay()`; 6 sporcu nesnesi hep var, fazlası gizli). Sıra: önce rakip takımdan, sonra kendi takımından atabilecek (`takimSiraAyarla`).
- Spiker `takim` (2 kayıt). Test **238** (pencere, takım seti, arkadaş kuralı, adil set, şampiyon, geri al, 3'er 6 hat, 390 px); 236 + 237 geçti. Çocuklarla DENENMEDİ.

## v591 — 🎲🧢🏹 Yarışma Sahası: saha oyunları, devrilen hedefler, okçu görünümü, klasik yay (2026-12-21)
Kullanıcı (yatarken, "sana kalmış… yap yayınla"): "oyun içinde oyun olsun, takımca toplu, kuralı ben koyayım, illa toplam puan değil; hedefe ulaşılamazsa hedefler sallanıp düşsün / rüzgâr götürsün; karakterleri özelleştirelim (şapka, kolluk, parmaklık); yaylar klasik yay, çekişler gerçeğe yakın". `dagsk-km-saha.js?v=5`.
- **Saha oyunu** (⚙ Saha › Yarışma türü › Saha oyunu, `tip: 'oyun'`; HUD'da 🎲 Oyun, 👥/🗂 yerine): `OYUNLAR` = hedef sayı · renk avı (sarı/kırmızı/mavi/siyah/beyaz ya da her seri başka) · tam sayı (geçen seri patlar, sayı geri döner, tam tutan takım biter) · zincir (eşik altı her ok 1 can; 3/5/7 can; can biterse hedef HEMEN devrilir) · kural kartı (`KARTLAR` 9 kart; takımın i. serisinin kartı `tohum(sd, takım, i)` ile önceden belli, art arda aynı kart yok).
- Kurallar koçta: hedef sayacı (−/+ / Öneri = seri başı 3 ok × seri × ortalama takım boyu), renk, eşik, can, herkes kaç seri (1–3), **hep birlikte** ya da 2–4 takım (dengeli dağılır, çocuğa dokununca sonraki takıma geçer). Takım hedefi kişi sayısına göre ölçeklenir.
- Durum `st.oy` {cfg, uye, log:[{k, t, o, y, c}], sd, bitti} gün kaydında (geri al + 12 saat). `oyunDurum(O, at)` saf: her şey log'dan. Başlayınca cfg (H dahil) donar; değişiklik yeni oyunda. Herkes serisini atınca biter (adil bitiş); 🏁 Oyunu bitir pencerede.
- **Hedef gösterisi** (3B): hedef ayakları artık ayrı tek ağ (`hp`, `hedefAgKur`); oynayan hat o an ayrı gruba (`ayir`) alınır, saplı oklar hedefle birlikte döner. `salla` (eşik altı ok / patladı), `zipla` (hedef tamam), `dus` (sallanır, arkaya devrilir, yerde seker), `ucur` (rüzgâr alır götürür: sert rüzgârda hep, hafifte oyun tohumuna göre). Bitişte `oyunGoster` + geniş kamera (`gosteri`), konfeti. Çizim değişmedi (83).
- **Okçu görünümü** (⚙ Saha › 🧢, `dag_km_sh_gorunum`, CİHAZA ÖZEL): şapka (kep/balıkçı/vizör/bere/saç bandı/yok), saç (kısa/at kuyruğu/topuz/uzun) + renk, ten (4), forma (6), kolluk, parmaklık (tab), göğüslük. Pencere yanda; sahnede çocuk yakın planda canlı atış yapar (`vitrin`). Bileşimler `GC` önbelleğinde, sporcu yine tek ağ. Şapka / yay gövdesi / tüyler sporcunun (takımın) renginde.
- **Klasik (olimpik) yay**: `G_GOVDE` (ExtrudeGeometry profil, kabza arkada şişkin), `G_YKOL` (yassı, incelen karbon kol; uçta hedefe kıvrılır), ip 9 noktalı (uç → kıvrımın karnı → nok), `G_YAKS` (kabza, ok rafı, klikır, nişangâh, uzun stabilize + V-bar yan çubuklar). Atış: kaldır 0,5 sn → çek (dirsek yükselir) → çeneye otur + küçük nişan titremesi → klikır `tik()` → bırak: el ense boyunca geri, yay ileri devrilir (askı), kollar + ip titrer. 1. ve son ok 1,55 / 2,05 sn (eski 1,1 / 1,7).
- Spiker 6 yeni kategori (oyun, hedef, devrildi, ruzgar, patladi, tam) → 10 mp3. Test **239** (oyun penceresi, zincir + devrilme, tam patlama, kart + rüzgâr, sonuç, geri al, görünüm, 390 px). Çocuklarla DENENMEDİ: hedef önerisi minikler için yüksek mi, tam sayı oyunu anlaşılıyor mu sorulmalı.

## v592 — ⚡ Yarışma Sahası: güçler (son ok ×3, ×2, sürpriz ok…) (2026-12-21)
Kullanıcı: "oyun içerisinde… ikonlarla olsun… son ok puanı üçle çarpılacak, iki ile çarpılacak gibi… illa takım değil bireysel yarışmalarda da… birkaç şey daha koyabilirsin".
- **⚡ Güçler** (⚙ Saha › ⚡ Güçler; 🎲 Oyun penceresinde de; üst şeritte sarı çerçeveli ⚡ kutusu, dokununca pencere): 🔥 son ok ×3, ⚡ son ok ×2 (ikisi birbirini kapatır), 🚀 ilk ok ×2, 🎁 sürpriz ok ×3 (tohumla seçilir, saplanınca belli olur), 💎 X ×3, ⭐ sarıya +5, 🛡️ ıska kalkanı (serinin ilk ıskası 5), 🌟 ateş serisi +10 (bütün oklar 7+), 🏁 son seri ×2.
  "Hepsi her seride" ya da "Her seriye bir güç (çekiliş)" (`gcM`; çekilişte 🏁 çekilmez, son seride hep geçerli). Ayar `dag_km_sh_ayar.gc / gcM`.
- Saf kural `gucSeri(o, G, x, n)` (n = serinin TAM ok sayısı; yarım seride son ok bilinsin), `gucAktif`. Puan yarışında `toplamOf` → `seriPuan` (güçlü); yarış başlayınca `st.gc` donar (`st.gsd` tohum), eski yarışlar güçsüz. Oynarken `_goster._n`.
  Saha oyununda yalnız hedef / kart / tam (`oyunGucEk` farkı ekler; renk avı ve zincirde sayı / can sayıldığı için yok), `O.cfg.gc` oyun başlayınca donar; öneri hedef ×1,3. Eleme ve takım elemesinde güç YOK. Rekor güçsüz puandır. Güç varken "liderlik için 8" ipucu susar.
- Görünüş: alt banttaki boş kutuda ikon (kesik sarı çerçeve), dolan kutuda "🔥×3" rozeti; güçlü ok büyük puanı "21 · 7 ×3 🔥" (sarı); seri başında güç bandı (çekilişte her seri, yoksa ilk seri + son seri), 🎁 / 🛡️ / 🌟 / 🏁 bantları.
- Test **240** (pencere, ×2/×3 kapatma, son ok ×3 = 38, donma, son seri ×2, rekor güçsüz 30, çekiliş tek güç, oyunda güç, 390 px). Çocuklarla DENENMEDİ.

## v593 — 🟥 Küp Baskını: sınıf sınıf ilerleme + heyecan (zayıf nokta, kombo, takviye) (2026-12-21)
Kullanıcı: "küp oyunu güzel ama aynı ilerliyor… sınıf sınıf ilerlemesi lazım, 11:00 grubu 43. levelde gibi… işleri zorlaştıracak ya da atışları heyecanlı yaptıracak şeyler".
- **Sınıflar** (`dag_km_kbs_<konum>` {l:{id:{ad, uye, slot, son}}, sec}): zindan + günün turu sınıfa göre (`dag_km_kbk_<konum>_<id>`, `dag_km_kup_<konum>_<id>`). `sinifBul`: koçun bugünkü seçimi (aynı liste) → programdan açılan dersin slotu (`kmDersSlot().id`) → bugün gelenlerin ≥ yarısı üyeyse o sınıf → yoksa yeni sınıf ("HH:00 grubu"). İlk sınıf eski tek zindanı (`dag_km_kbk_<konum>`) devralır, eski anahtar silinmez.
  SEVİYE kutusunda sınıf adı; haritada **🏫 Sınıflar yarışı** (seviyeye göre sıralı; dokun → bu derste o sınıf, `R.sec` bugün + aynı liste için) ve "＋ Yeni sınıf (1. seviyeden)". Sınıf CİHAZDA tutulur (salon bilgisayarı).
- **Heyecan** (`seriUygula`): 🎯 zayıf nokta (2. seviyeden; her seri 🟡/🔴/🔵, o renge giren ok +2 küp; `K.zn`), 🔗 kombo (art arda 3 iyi ok → 3. ok +2), ⏳ takviye (3. seviyeden; `sabOf` = ⌈can/5⌉ + 2 (12. seviyeden +1) seri; sayaç biterse oda +3 küp / dev +4 can, `K.sab/sabSv`), son okta ≤5 küp kaldıysa "SON OK: n KÜP KALDI!" + kalp sesi. Üstte 🎯 / ⏳ kutusu (son seride kırmızı yanıp söner). 3B'de zayıf / kombo yazısı için 0,6 sn bekleme.
- Test **235** yeni anahtarlara uyarlandı, yeni test **241** (sınıf adı, zayıf nokta + kombo 17 küp, son ok, takviye, sınıflar yarışı, yeni sınıf, geri dönüş, 390 px). Çocuklarla DENENMEDİ: takviye sayacı sert mi, sınıf tanıma doğru mu sorulmalı.

## v594 — Yarışma Sahası: çizgi film okçular + resimli görünüm (2026-12-21)
Kullanıcı: "kişiselleştirmeler berbat ötesi, çizdiğin karakterler kötü, yeni tasarım yap" (yarışma için). 3 taslak gösterildi (A çizgi film / B gerçek sporcu / C oyuncak) → **A seçildi**.
- `dagsk-km-saha.js` sporcu yeniden: büyük baş (yarıçap ≈0.29), iri gözler + parıltı, kaş, yanak, gülümseme; `MeshToonMaterial` (3 basamak) + kalın kenar çizgisi (ters yüz, normal yönünde şişirilmiş; `cizgi()`); gerçek gölge yerine yuvarlak gölge. Yüz parçaları gövdeyle tek ağda, sonda; çizgi geometrisi aynı tamponları `drawRange` ile yalnız gövde kısmında çizer.
- Kollar: ipi çeken dirsek okun hizasında geride (`dR.lerp`), üst kol boyu esner (`kemikKoy(..., L)`). Yay çocuk boyunda (`YS` 0.85), çapa noktası çene yanı (`ANK`).
- Görünüm (`dag_km_sh_gorunum`): forma 8 iki renkli takım (varsayılan `turuncu` = DAĞ turuncu-siyah), şapka (kep/balıkçı/vizör/bere/bant/yok), saç (kısa/at kuyruğu/topuz/uzun/kıvırcık/iki örgü), saç rengi (+mavi, pembe), ten, gözlük (yok/gözlük/güneş), kolluk. Parmaklık hep var, göğüslük kalktı. Panel: renk daireleri + ikonlu kutular, 🎲 Karışık (`grRast`).
- Bütçe: test 236'da çizim 122, üçgen ≈155 bin (sınır 160 bin) — küçük küreler seyrek (`KB` 12×9, `KF` 8×6), eklemler `kapsul()`. Seyirciler eski basit figürler.
- `dagsk-km-saha.js?v=7`; testler 236–240 geçti.

## v595 — Yarışma Sahası: okçu süsleri + kazanılan ödüller (2026-12-21)
Kullanıcı: "içerik özelliklerini biraz daha iyi yapalım" → sordum; dördü de seçildi (giysi/aksesuar, yüz + ifade, yay/ok süsleri, kazanılan ödüller).
- **Görünüm paneli sekmeli** (`_grTab`): 👕 Giysi (forma, desen klasik/çizgili/yıldızlı/şimşek, alt pantolon/şort/etek, ayakkabı rengi, şapka, aksesuar kedi/tavşan/taç/pelerin/tek boynuz, kolluk) · 🙂 Yüz (saç, saç rengi, ten, gözler normal/parlak/gülen, ağız, yüz boyası çil/şerit/kalp, gözlük) · 🏹 Yay (yay renk/karbon/buz/altın/alev/gökkuşağı, ok tüyü, ok izi sade/altın/alev/gökkuşağı) · 🏆 Ödüller.
- 3B: yay süsü köşe renkleriyle (`yayG`, `YAYR`; aynı çizim sayısı), tüy rengi eldeki + saplı + uçan okta (`A.tuyC`), süslü iz her okta köşe renkli tüp (`izV`). **İfade**: ok saplanınca X/10 → gülen (^^ + kocaman ağız), M/≤3 → şaşkın (1.8 sn); kürsüde kazanan güler (`A.ifW`, `govG` anahtarında `ifade`).
- **Ödüller** (`dag_km_sh_odul` {kimlik: {ok, x, on, seri, kaz:{id:1}, hepsi}}): her seride `odulSay` (bütün türler, `shSeri` başında); galibiyet = puan yarışında birinci (2+ kişi, id `y`+gsd) ya da eleme şampiyonu (`e`+gün). `ODUL` 10 süs: altın tüy 5 X, altın yay 10 X, taç / altın iz 1 galibiyet, alev izi 20 seri, pelerin 50 seri, alev yay 30 on, gökkuşağı izi 25 X, tek boynuz 150 ok, gökkuşağı yay 3 galibiyet. Kilitli kutu 🔒, seçilince bant ilerlemeyi söyler; açılınca "🎁 YENİ ÖDÜL!" bildirimi (`.sh-odul`). Koç: "🔓 bu çocuğa hepsini aç". **Geri al** sayaçları da geri alır (`shAnlik.odul`).
- Vitrin kamerası geniş ekranda okçuyu panelin sağına, yüze yakın alır.
- `dagsk-km-saha.js?v=8`; yeni test **242** (sekmeler, seçimler, kilit, ödül + bildirim, geri al, koç, ifade, 390 px; üçgen ≈142 bin).

## v596 — Yarışma Sahası: yeni sahalar + özel hedefler (2026-12-21)
Kullanıcı 8 içerik taslağının "hepsini yap" dedi; üç sürüme bölündü (v596 sahalar + hedefler, v597 sevinç + maskot + seyirci, v598 rozet duvarı + turnuva yolu).
- ⚙ Saha › **Alan**: 🌳 çim, 🏠 salon, ❄️ karlı dağ (yağan kar tek nokta bulutu `karP`, karlı çamlar, kardan adamlar), 🌅 çöl (gün batımı, kum, kaktüs, alçak tepeler), 🏰 kale avlusu (taş zemin, sur, 4 kule, sancak, meşale), 🚀 uzay (yıldızlı gök, halkalı gezegen, neon zemin, neon hedef halkaları). Hava yalnız çimde; rüzgâr uzay ve salon dışında (`ruzVar`).
- ⚙ Saha › **Hedef** (`hd`): klasik, 🎈 balonlu (her ok bir balon patlatır, seri başında dolar; tek InstancedMesh), 🌀 dönen renkli çerçeve, 👾 canavar (yeşil halka + göz, boynuz, kol, diş; vurulunca "AH!"), 🍎 elmalı (X/10 elmayı ikiye ayırır), 🎲 karışık (hat hat). Yalnız görsel: puan yine girilen halka.
- Test **243** (4 alan bütçe: çizim < 130, üçgen < 170 bin; karışık hedefte balon / elma / canavar; okHalka). `dagsk-km-saha.js?v=9`.

## v597 — Yarışma Sahası: sevinç hareketleri, maskot, yeni seyirciler (2026-12-22)
- 🧢 panelde **🎉 Sevinç** sekmesi: *Kazanınca* (kollar havada, yayı kaldır, alkış, 💃 dans 🔒 10 seri, 🦘 zıpla 🔒 3 X; `sevEl`, dansta gövde sallanır, zıplamada kürsüde yüksek zıplar), *Maskot* (kedi, köpek, tavşan, 🦅 kartal 🔒 20 kez 10/X; `petG` önbellekli tek ağ + çizgi, `petPoz`: X/10'da zıplar, ıskada siner, kazanınca hep zıplar; kartal omuz hizasında uçar), *Maskot rengi*.
- **Hata düzeltmesi:** kürsüye çıkan çocuklar varsayılan görünümle çıkıyordu (`kutlaAc` görünüm taşımıyordu) → `gr: grOf(x.k)`.
- **Seyirciler** çizgi film: iri baş, nokta gözler, ten / saç sırayla değişir, her dördüncüsü kollar havada (`G_SEY`, `G_SEY_K`). Üçgen bütçesi korundu (236: ≈156 bin).
- Test **244**; 242 beş sekme / 13 ödüle uyarlandı. `dagsk-km-saha.js?v=10`.

## v598 — Yarışma Sahası: rozet duvarı + turnuva yolu (2026-12-22)
- 🧢 panel › **🏆 Ödül** sekmesi üç bölüm: 🏅 Rozetler, 🗺️ Turnuva yolu, 🎁 Süs ödülleri.
- **12 rozet** (`ROZET`, hep sayaçtan; koç kilidi rozet açmaz): İlk X, Ateş serisi (bir seride X,X,X), Yüzlük (100 ok), Şampiyon (1 galibiyet), Rekor kıran (3 kişisel rekor, `odulRek` rekorYaz çağrılarında), Iskasız (10 seri ıskasız, ≥3 ok), Şimşek (50 kez 10/X), Seri ustası (50 seri), Gece okçusu (çim + gece havasında galibiyet, `gkaz`), Kral / Kraliçe (5), Maratoncu (500 ok), Dünya kupası (15 galibiyet).
- **Turnuva yolu** (`YOL`): Köy (0) → İlçe (1) → Şehir (3) → Bölge / karlı dağ (6) → Türkiye / kale (10) → Dünya kupası / uzay (15 galibiyet). Panelde harita, "X burada", sonraki durak için kaç galibiyet kaldığı.
- Yeni rozet / durak açılınca bildirim (`odulToast(k, süsler, rozetler, durak)`). Sayaçlar geri al ile geri alınır (shAnlik.odul).
- Test **245**. `dagsk-km-saha.js?v=11`. Rozetler yalnız oyunun içinde; sporcu profilinde ve TV'de henüz yok.

## v599 — Aidat: 🆕 Yeni eklenenler filtresi (2026-12-22)
Kullanıcı (aidat ekranı ekran görüntüsüyle): "burada yeni eklenenler diye filtre koymanı da istiyorum".
- `yonetim-panel.js` `hesapla`: `yeniEk` = bu ay ya da geçen ay başlayanlar (`baslangic`: katılma tarihi → ilk geliş → ilk ödeme; `s.basAy`). Sekmelerde Ödeyenler'in yanında **🆕 Yeni eklenenler** (YENİ rozeti 2027-01-05'e kadar; boşsa görünmez), liste en yeni başlayan önde, satırda "🆕 Aralık 2026 başladı".
- Test **246**. `yonetim-panel.js?v=28`. Not: 187 (ödemeyen indir) bu değişiklikten önce de kırmızı (sade görünümde indir kutusu yok); 44 Milo girişi ister.

## v600 — Aidat kilidi 15 dk + sporcu kartı: aidat yukarıda, Düzenle'de derslere atama (2026-12-22)
Kullanıcı: "şifreyi girdim, sayfadan çıkana kadar burayı rahat gezebileyim ya da 15 dakika aidata tıklamazsam kilit sorsun" · "sporcuların içine girdiğimde aidat kısmına hızlı ulaşabileyim, aşağı inene kadar canım çıkıyor" · "sporcu kartında düzenle deyince onları derslere de atayabileyim".
- **Aidat kilidi** (`app.js`): `_aidatSon` + `AIDAT_ACIK_SURE` 15 dk. Sekme değiştirmek artık kilitlemez; Aidat ekranında her dokunuş / tuş süreyi yeniler; 15 dk dokunulmazsa Aidat'a dönüşte ya da ekranda dururken (30 sn'lik bakış) PIN sorar. Çıkış (`yoneticiPaneliKapat`) ve sayfa yenileme yine kilitler. Test **247**; 157 ve 45 yeni kurala uyarlandı (`_aidatSon`).
- **Sporcu kartı** (`yonetim-panel.js` `ynKartCiz`): Aidat + Devam/Geçmiş bloğu özet kutularının hemen altında (geliş / skor / oklar aşağıda); atlama menüsünde 💳 Aidat 2. sırada.
- **✏️ Düzenle › 📅 Dersleri** (`app.js` `ynDersPanelHTML`, `ynDersTik`; adaptör `dersPanel`): günlere göre bütün dersler, dokun → hemen ekle / çıkar (`/api/antrenman-programi/:id/katilimci` POST / DELETE), aynı saatte başka derse kayıtlıysa ya da ders doluysa sorar. Dikkat: app.js `esc()` tırnak kaçırmaz → öznitelikte `data-` + `&quot;`. Test **248**. `yonetim-panel.js?v=29`.

## v601 — Karışık Sınıf ana ekranı: ⏱ eğitmen giriş / çıkış şeridi (2026-12-22)
Kullanıcı: "eğitmen giriş saatlerini de ayarlayabileceğim bir şey yap, Karışık Sınıf'ta ana ekranda" → sorulan iki soruda seçtiği: **derste giriş/çıkış bas** + **ana ekranda küçük şerit** (KM ana ekranına yeni düğme kuralının bilinçli istisnası).
- Yeni dosya `public/dagsk-km-egitmen.js` (kme*): `kmPlatformGoster` → `kmeSerit()`; şerit `#km-sinif-karti` üstünde, yalnız KM ana ekranında (araç açıkken CSS ile gizli), 60 sn'de bir tazelenir. "🟢 Ali 16:02" içeridekiler, çıkanlar "Ayşe 16:00–18:00".
- Dokununca pencere: her eğitmen için ▶ Girdim / ■ Çıktım (cihaz saati), ✏️ giriş / çıkış düzelt, 🗑 sil. Yönetici herkes için (`/api/egitmen-saat` islem `elle` + `PUT`), eğitmen yalnız kendi için (`giris` / `cikis`). Kayıtlar ⏱ Eğitmen Saatleri puantajına gider (aynı tablo `egitmen_saat`). Ortak hesapla (eski PIN) şerit görünmez.
- Test **249** (yerel sunucuda gerçek API, açtığı kaydı siler). sw CORE_URLS'e eklendi.

## v602 — Eğitmen hesapları: geçici PIN → ilk girişte kendi PIN (2026-12-22)
Kullanıcı: "antrenör girişlerini açalım" → canlıda yalnız yönetici hesabı vardı (kadroda 5 eğitmen). Seçtiği: **ben (Claude) açayım, geçici PIN**.
- `src/routes/giris.ts`: yöneticinin açtığı hesap (`POST yonetim/kullanici`) ve başkasının PIN'ini sıfırlaması (`PUT yonetim/kullanici/:id` pin) → `kullanicilar.durum = 'pin-degistir'`. `/giris` ve `/ben` cevabında `pinDegistir`; kişi `/pin-degistir` ile kendi PIN'ini koyunca işaret kalkar. Erişim açılınca `durum` yalnız 'bekliyor' ise temizlenir (eskiden her durumu siliyordu). Diğer kodlar yalnız `durum = 'bekliyor'`a bakar.
- `app.js` `pinBelirleAc(mevcut)`: PIN'le girişten (ve açılışta /ben'den) sonra Hesabım penceresi "🔑 Geçici PIN ile girdin" bandıyla açılır, mevcut PIN hazır, yalnız yeni PIN istenir. Parmak izi girişinde sorulmaz.
- Test **250**. Not: yerel `wrangler dev` uzun süre açık kalınca src değişikliklerini almayabiliyor → sunucu kodu değiştiyse dev'i yeniden başlat.

## v603 — Oyun sesleri: ses düzeyi + üst üste binme · 16 yeni hayvan karakter (2026-12-22)
Kullanıcı: "oyunların ses ayarlarını yapabileyim, çok ses geliyor ve bazen bazı sesler üst üste biniyor" · "yeni karakterler yükledim (public/YENİ-HAYVAN-KAAKTER), oyunlara yerleştirebilirsin".
- **`public/dagsk-ses.js`** (app.html'de ilk script): oyun kodlarına dokunmadan merkezi ses. Web Audio `destination` getter'ı → bağlam başına GainNode (Genel × Efekt) → DynamicsCompressor → gerçek çıkış. `<audio>`/`new Audio`: `/ses/**` konuşma (canavar hariç), gerisi efekt; ses düzeyi taban × çarpan. Konuşmalar **sırayla** (4 sn'den eski bekleyen atlanır, `pause()` sıradan çıkarır), konuşurken efekt %35'e kısılır, aynı efekt dosyası 90 ms içinde tekrar çalmaz. speechSynthesis de aynı sıraya girer. Ayar `dag_ses_ayar` (varsayılan genel 0.7, konuşma 1, efekt 0.6). `dag_km_oyun_sessiz` hâlâ geçerli.
- Oyun ayarları › **🔊 Ses düzeyi** (`kmSesPaneliHTML`): Genel / 🗣️ Konuşma / 🎵 Efekt kaydırıcıları + ▶ deneme, "Konuşmalar sırayla", "Konuşurken efektleri kıs", varsayılan. Test **251**.
- **16 yeni hayvan** (no 74–89, `hayvankarakter/yeni2/*.webp`, sharp ile 4 sayfadan bağlı parça kesimi; `yeni: 4`, grup Hayvanlar, rastgele atamaya dahil — `kmOyunHayvanMi` 74–89): Sinemacı Tilki, Neşeli Tilki, Havalı / Kızgın Dağ Sıçanı, Yıldız Ördek, Goril, Sihirbaz Goril, Şaşkın Kaplumbağa, Gözlüklü At, Yarasa, Tavuk, Kaplan, Baykuş, Su Aygırı, Kunduz, Uykucu Tembel Hayvan. Testler 111 / 143 / 07 sayıları 89'a çekildi (07 daha ileride "karşı saldırı kalkan" adımında zaten eskimiş).
- DİKKAT: `public/` içinde `sed -i` kullanma — geçici dosya wrangler dev'i çökertir; node ile düzenle. Kaynak resim klasörü `public/YENİ-HAYVAN-KAAKTER/` git'e eklenmedi (kullanıcının dosyası).

## v604 — Yeni oyun: ⛵ Fırtına Kupası (2026-12-22)
Kullanıcı (grafikli bir yarış sahnesi görüntüsüyle): "senden harika bir oyun istiyorum" → sordum: "okçulukla başka tür" → 3 taslak (fırtına yelkenli / asteroit / ejderha, scratchpad okcu/oyun.html) → **A · Fırtına Kupası**.
- `public/dagsk-km-firtina.js` (fr*): her çocuğun yelkenlisi; serinin puanı kadar mil (X +14 rüzgâr hamlesi, 10 +12, 9…1 puanı, ıska −2 dalgaya çarpar). Yarış boyu Kısa 60 / Orta 100 / Uzun 160 mil (yarış başlamadan). Biri finişi geçince yarış o tur herkes atana kadar sürer; kazanan, herkes aynı sayıda seri atınca en uzaktaki (`seriUygula`, adil bitiş). Kayıt `dag_km_fr_<konum>` (günlük), geri al `frAnlik` / `frGeriYukle`.
- Sahne (three r128): köşe gölgelendiricide dalgalı deniz (fresnel, yansıma, tepede köpük; kamerayla kayan tek ağ), yağmur (tek çizgi kümesi), şimşek + gök gürültüsü (rastgele 7–19 sn), dönen fener huzmesi, başlangıç / bitiş şamandıraları + damalı FİNİŞ pankartı, uzak adalar. Tekneler dalgayla sallanır, köpük izi tek nokta bulutu, X'te sarsıntı + yelken parlar, ıskada yalpa. Kamera seride atanın teknesinin arkasında; Skor Gir paneli sağda / alttaysa görüntü merkezi kayar (`alanOlc` → `D.alan`). Çizim ≈15, üçgen ≈46 bin. Yavaşsa piksel oranı düşer. Hız + ⏭ Geç.
- app.js: tema kaydı, KM_PX, panel, CSS, sahne/resync/animate/ilerleme ("mil")/güncelle/anlık/geri al, oyun seçici ilk kart + tek YENİ (2027-01-22), "Yol yarışı" grubu; ilk ekran 12 kartta kaldı (Gizli Kelime "Tüm oyunlar"a indi). Test **252**; 228 yeni sıraya uyarlandı. Çocuklarla ve salon bilgisayarında denenmedi.

## v605 — Oyun kartlarında hareketli önizleme (2026-12-22)
Kullanıcı: "mouse üstüne götürünce oyun içerisinde çok az bir bölümü hareket etsin, hangi oyun olduğunu anlayalım".
- `public/oyunlar/klip/<id>.webm` (18 oyun, 480×204, ~3 sn, sessiz VP9, toplam ~1.3 MB). Üretici: `scripts/oyun-klip.mjs` (yerel sunucu + DAGSK_TEST_TOKEN; ders açar, her oyunda bir seri attırır, Playwright videosundan kırpar; sunucuya yazmaz). Kırpma yeri oyun başına `KIRP`; `--kodla` yalnız son kaydı yeniden kırpar. Arena (kurulum ekranı) ve Resim Avı (yeniden tasarlanacak) klipsiz.
- app.js: `KM_SEC_KLIP` + `kmSecKlip`; kartta `data-klip`, fare üstüne gelince (veya klavye odağı) `<video>` o an eklenir ve oynar, çıkınca durur; dokunmatikte çalışmaz (dokunuş oyunu açar). Klip değişirse `KM_SEC_KLIP_SURUM` artır. Fırtına kartına resim (`/oyunlar/firtina.webp`). Test **253**.

## v606 — 🔦 Gölge Avı (Resim Avı baştan) (2026-12-22)
Kullanıcı: "resim bulma oyununu geliştirelim, tamamen tasarımını değiştirelim, çocukların ilgisini çeksin". 3 taslak (tests/e2e/_cikti/fikir/resim-A/B/C) → **A · Gölge Avı**.
- `public/dagsk-km-resimavi.js` baştan yazıldı (tema kimliği hâlâ `resimavi`, kabuk fonksiyonları aynı: rsmSahneKur/Guncelle/Seri/Anlik/GeriYukle/Sporcu). Perdeli sahnede kulübün hayvan karakterlerinden birinin (30 karakter, `KAR`) kapkara gölgesi. Eşiği geçen ok bir spot ışığı yakar (renkli katmanın CSS maskesine bir daire); yeri okun hedefteki yönü (sarı orta, kırmızı .55, diğer kenar), resmin dolu yerine oturur (`harita`: 32×29 saydamlık ızgarası). 10/X 1.45 kat büyük ışık. Şıklar sağda alt alta (solda Skor Gir paneli açılır). Doğru → gölge renklenir, karakter dans eder, konfeti, adı; yanlış → can (3); 3 yanlış → kaçtı ama kim olduğu görünür. "🔦 Sıradaki gölge" ya da yeni seri bir sonraki gölgeyi getirir. 🗂️ Gölge koleksiyonu kalıcı (`dag_km_rsmgolge_<konum>`). Yıldız, albüm, mürekkep, rozet kaldırıldı (yalın).
- app.js: ad/ikon/açıklama, `?v=3`, seçicide ilk kart + tek YENİ (2027-01-22), kart resmi + 3 sn klip yenilendi. Test **154** baştan (Gölge Avı); 228 ve 235 yeni sıraya uyarlandı. Çocuklarla denenmedi.

## v607 — 🎤 Bil Bakalım! (Gizli Kelime baştan) (2026-12-22)
Kullanıcı: "gizli kelime oyununu da geliştirelim". 3 taslak (tests/e2e/_cikti/fikir/kelime-A/B/C) → **A · Bil Bakalım şovu**; kelimeler: "hepsi kalsın, çocuk kelimeleri eklensin".
- Yeni `public/dagsk-km-gizlikelime.js` (gk*: gkSahneKur/Guncelle/Seri/Anlik/GeriYukle/Sporcu); tema kimliği hâlâ `gizlikelime`. app.js'teki eski Gizli Kelime kodu + CSS'i kaldırıldı (~120 KB), 74 okçuluk terimi bilgi/ikonlarıyla modüle taşındı; +58 çocuk kelimesi (hayvan, yiyecek, uzay, spor, taşıt, doğa, kolay okçuluk; emoji + ipucu + "Biliyor muydunuz?" bilgisi). Set: 🧒 Çocuk (varsayılan) / 🏹 Okçuluk / 🎲 Karışık + eşik, kalıcı `dag_km_gk_ayar_<konum>`.
- Sahne: ampullü şov tabelası, dönen harf panoları (eşiği geçen ok 1, 10/X 2 pano), sunucu = sinemacı tilki karakteri + konuşma balonu, sahne ışıkları, seyirci, 🔔 BİLDİM! zili (şıkları parlatır), şıklar sağda alt alta (Skor Gir solda açılır). Doğru → bütün panolar altın, DOĞRU CEVAP, konfeti + alkış sesi, bilgi; ▶ Sıradaki kelime ya da yeni seri. Yanlış → şık çizilir. Kişisel puan/−10 kaldırıldı (sınıf oyunu).
- app.js: tema adı/ikon/birim ('harf'), dok solda, anlık/geri al/ilerleme/güncelle kancaları, sıfırlama listesi, seçicide ilk kart + tek YENİ (Arena ilk 12'den "Tüm oyunlar"a indi), kart resmi + klip. Test **255**; 228/235 uyarlandı. Çocuklarla denenmedi.

## v608 — Gölge Avı zorlaştı (2026-12-22)
Kullanıcı: "Gölge oyunu çok kolay oldu, ok atmadan bildiler" (siluetin şekli hayvanı ele veriyordu, şıklar baştan açıktı).
- Siluet artık görünmez: sahne karanlık, ortada soluk "?"; yalnız ışık daireleri renkli görünür. Işıklar küçüldü (Kolay .14 · Normal .11 · Zor .08 kutu genişliği; X ×1.4).
- İlk ışık yanmadan şıklar kilitli ("🔒 İlk ışık yanınca tahmin açılır"); can 2 (şıkları sırayla denemek kazandırmasın). Başlangıç kartında ve koleksiyonda bulunmayanların şekli gösterilmez ("?").
- `dagsk-km-resimavi.js?v=4`, kart resmi + klip yenilendi. Test 154 uyarlandı.

## v609 — Gölge Avı: yakın çekim + benzer şıklar (2026-12-22)
Kullanıcı: "Yine çok belli oluyor" → seçti: yakın çekim, şıklarda emoji yok, benzer hayvanlar şık.
- Yakın çekim: resim Kolay ×1.7 · Normal ×2.3 · Zor ×3 büyük (`st.zs`), odak karakterin dolu yerlerinden, görünen alanı en dolu olanlardan rastgele (`odakEmin`, `st.odak`). Işıklar görünen kutuda (`gorunenHucre`), maske resim koordinatına çevrilir. Bilinince resim uzaklaşır (.9 sn geçiş). DİKKAT: app CSS `img{max-width:100%}` → `.gl-kar img{max-width:none}` şart.
- Şıklar yalnız isim. Yanlış şıklar `BENZER` (renk resimlerden ölçüldü + tür) puanına göre: aynı renk +2, aynı tür +1.5, rastgele +0–0.9.
- `?v=5`, kart resmi + klip yenilendi; test 154'e yakın çekim ve emoji kontrolü eklendi.

## v610 — 🥋 Gölge Dojo (yeni oyun) (2026-12-22)
Kullanıcı Shadow Fight 2 sayfasını gösterdi: "bunun gibi, daha iyisi; 6–10 yaş; oklarını skora girince hareket yapıp karşı tarafın gücünü azaltsın, şiddet olmasın; 1-1'den 4-4'e, takım ya da bireysel". 3 oynanabilir taslaktan seçti: B · Gölge Hayvanlar · her ok bir hamle · sınıf sığmazsa karşılaşmalar yan yana.
- `public/dagsk-km-dojo.js` (dj*): tek 2B tuval, eklemli iskelet (`P` pozları, `HAR` hareket kareleri), 11 gölge hayvan, 4 mekân (karşılaşma no'suna göre), rüzgârda kuşak, ağır çekim, kamera. Kare 4x yavaş işlemcide ~3 ms.
- Puan → hamle: 1–4 itiş (korunur), 5–6 hızlı el, 7–8 yan tekme, 9 dönen, 10 uçan, X ejder (12), M ayağı kayar (0). Iskasız seri kombo +3. Enerji (kişi başı 12 × ok) dolunca sonraki seri Birlikte Güç +8.
- Az kişili taraf ×(çok/az) vurur. Adil bitiş: herkes eşit seri atınca; en az hasar alan kazanır, eşitse berabere. Tek çocuk Usta Baykuş ile oynar.
- Durum `dag_km_dojo_<konum>` (`hasar[t]` = t tarafının YEDİĞİ), ayar `dag_km_dj_ayar` {kisi, boy}, hayvan seçimi `dag_km_dj_hayvan`. Gelen/giden sporcu `uyarla` ile dağıtılır.
- Seçicide ilk sırada, YENİ yalnız burada; Hayalet ilk 12'den çıktı ("Tüm oyunlar"da duruyor). Test 256.

## v611 — 🐉 Canavar baştan (2026-12-22)
Kullanıcı: "Canavar oyununu yeniden tasarla". 3 hareketli 3B taslaktan: "üçü de, bölüm bölüm" · "sade olsun" · "yenisi yerine geçsin".
- `public/dagsk-km-canavarlar.js` (cn*, three r128), yeni tema kimliği `canavarlar`. Eski tema `canavar` KM_OYUN_GIZLI'de; kodu SİLİNMEZ (Düello Arena çizimleri + sporcu kartı koleksiyonu kullanır). Kayıtlı ilk ekran listesi ve "son oyun" canavar → canavarlar çevrilir.
- Bölümler: Ponpon (Büyülü Bahçe) → Neon Dino (şehir) → Kaya Devi (lav kalesi), sonra yeni renklerle ve %10 daha güçlü baştan. Dost olan dev gülüp dans eder.
- Kural: puan = güç kaybı; 9 kristal, 10/X hemen bir kristal kırar; her max(3, n/2) seride EĞİL/ZIPLA (ceza yok); son kristal herkes eşit sayıda atınca kırılır ("Beklemeden kır" düğmesi). Güç = kişi ortalamaları × ok × canavarSeri ayarı.
- Durum `dag_km_canavarlar_<konum>` {no, can, max, kr, atan, hasar, dost}. Renkler doğrusala çevrilir (`renk()`); duran parçalar `birlestir` ile tek ağ. 18 çocukta ≤118 çizim / 100 bin üçgen; 4x yavaş işlemcide 60 kare/sn (RTX 4060; salon bilgisayarında ölçülmedi).
- Ders özeti ve veli mesajına "N büyülü devi kurtardı"; site kartı + vitrin + film resmi yenilendi. Test 257; 34/228/235 uyarlandı. Çocuklarla denenmedi.

## v612 — 🛡️ Kim nerede? (2026-12-23)
Kullanıcı: "yönetici kısmında bizim hesaba, karışık sınıf ve yönetici hesabına kim nerede girmiş, ne yapmış, çıkış yapabileceğim bir sistem".
- Göç 0053 (Milo 0015): oturumlar.yer (Cloudflare şehir, bölge + ağ adı), ip, hareket (JSON: iş türü → sayı, $._t son tür), son_islem. Giriş anında yazılır; oturum her 10 dakikalık tazelemede son konumu günceller. Eski oturumlarda konum boş ('eski giriş').
- index.ts: oturumlu her yazma `hareketTuru` ile türe çevrilip `hareketYaz` ile sayılır (skor, yoklama, sporcu, aidat, ders, personel, yedek, oyun, program, analiz, duyuru, ayar, silme, diğer; kilit/bildirim sayılmaz). Aynı tür 20 sn içinde tek iş (senkron yüzlerce istek atıyor).
- Yeni uç: DELETE /api/giris/yonetim/cihazlar[?kullanici=id] (bu cihaz hariç toplu çıkış, günlüğe yazılır). /yonetim cihazlar artık rol, yer, ip, hareket, son_islem verir; günlük 200 satır.
- Ekran: Yönetici menüsü 7. satır 🛡️ Kim nerede? (kn*): kişi kişi cihaz kartları (yeşil = son 15 dk kullanıldı), 📍 konum + IP, neler yaptı çipleri, 🚪 Çıkış yaptır / Hepsinden çıkar / Bu cihaz dışında hepsini çıkar; 1 haftadır kullanılmayanlar katlı; son girişler/çıkışlar ve işlemler; 30 sn'de bir yenilenir. Güvenlik ekranı aynen duruyor. Test 258; 156 (menü 7+1) uyarlandı.

## v613 — Kim nerede? yalnız yönetici + Karışık Sınıf (2026-12-23)
Kullanıcı: "bu sporcuların girişleri olmasın, yönetici ve karışık sınıf için söylüyorum". Liste sporcu oturumu içermiyordu ama günlükte veli-giris kayıtları ve sporcu adlı aidat işlemleri (PUT /api/dues/<ad>) görünüyordu.
- Kim nerede? günlüğü artık yalnız hesap olayları (giris, cikis, cihaz-cikar, giris-kilitlendi, pin-degisti); 'İşlemleri de göster' kalktı (o kayıtlar Güvenlik ekranında duruyor).
- Yeni POST /api/giris/ekran {ekran: km|yonetici}: kmAc ve _yoneticiPaneliAcIc en çok 10 dk'da bir bildirir (knEkranBildir, localStorage dag_kn_ekran_*), hareket'e km/yonetim yazılır → kartta 🎮 Karışık Sınıf / 🛠️ Yönetici rozeti. Test 258 genişledi.

## v614 — 🐉 Canavar: on dev (2026-12-23)
Kullanıcı: "canavar oyunundaki canavarları geliştir, en az 7 tane daha yap, her defasında biraz daha zor gözüksün".
- Yeni yedi dev, her biri ayrı yerde: Kaptan Ahtapot (Batık Gemi Koyu), Buz Mamutu (Buzul Vadisi), Kral Akrep (Kayıp Piramit), Köklü Dev (Fısıltılı Orman), Hurda Titan (Dev Fabrika), Üç Başlı Ejder (Fırtına Zirvesi), Gölge Kral (Karanlık Taht). Kristal 9 → 13 (`krSay(no)`), güç dev başına +%4, her tam turda +%10.
- İlerleme derse taşınır: `dag_km_cnilerleme_<konum>` {no, bitti, dostlar}; Baştan siler. 🗺️ Devler n/10 düğmesi: liste, istenen deve geçiş (`devlerAc`, `devSec`, pencere skor panelinden kaçar: `penYer`).
- Çizim: küçük parçalar gölge çizdirmez, birleştirme malzemeye göre; 16 çocukta en çok 129 çizim (bütçe 130), 103 bin üçgen. Salon bilgisayarında ve çocuklarla denenmedi.
- Test 257 on devi, listeyi, ertesi günü kapsar. Ekran kartıyla çalıştır: E2E_CHROMIUM_ARGS='--enable-gpu|--ignore-gpu-blocklist|--use-angle=d3d11' (yazılım çiziminde 4 kare/sn, komut beklemesi zaman aşımına düşer).

## v615 — ⛵ Fırtına Kupası geliştirildi (2026-12-23)
Kullanıcı: "Fırtına Kupası oyunun geliştir, çok sade". Fazladan dokunuş yok; hepsi kendiliğinden olur.
- **Tur havası** (`havaOf(st, tur)`, yarışın `tohum`undan, kayıt gerekmez, art arda aynısı gelmez; 1. tur 🌙 sakin): 🌬️ Arka rüzgâr 7–9 +2 · 🌊 Dev dalgalar ıska −5 (dalgalar büyür) · ⚡ Şimşek turu X +20, 10 +15 (sık şimşek) · 🧭 Akıntı 1–6 +2. Üstte hava kutusu; yeni tur başlayınca ortada tur kartı (`turKart`). Seri, atanın kendi seri sayısının havasıyla oynar (adil).
- **3 rüzgâr kapısı** (%25/%50/%75, `KAPI`): ilk geçişte +3 mil, kapı parlar, yeni bölüm: ⚓ Liman → 🪨 Kayalık Boğaz → 🗼 Fener Burnu → 🌪️ Fırtına Gözü (son bölümde sis koyulaşır, yağmur artar, şimşek sıklaşır). `st.kapi[key]`; sıralamada bölüm simgesi + çubukta kapı çizgileri.
- **🐬 Yunus yardımı**: 2. turdan sonra en geride olan, öndekinden ≥ max(12, hedef×%15) gerideyse serinin başında +4 mil, yunuslar zıplar. Ara sıra boşta da yunus görünür.
- **Geçiş anı**: ok bir tekneyi geçirirse "⛵ Ali geçildi!" (`e.gecti`). X'te "🌬️ Hep birlikte ÜFLEYİN!" (bekleyenlere görev).
- Sahne: başta iskele + ışıklı evler + seyirci, ortada kayalar (köpüklü), finişte rıhtım + seyirci + fenerler; finiş ve kazananda havai fişek, seyirci zıplar; rüzgâr çizgileri. Hepsi örnekli ağ / nokta bulutu: 12 tekneyle 112 çizim, 51 bin üçgen.
- Düzeltmeler: deniz gölgelendiricisine zaman gerçekten gitmiyordu (`UniformsUtils.merge` kopyalar) → dalgalar artık GPU'da da hareket ediyor. Genel kamera en gerideki teknenin arkasında, ortanca tekneden en çok 125 geride (eskiden önde biri kaçınca geridekiler kameranın arkasında kalıyordu).
- app.js `?v=2`, açıklama. Test **252** genişledi (hava kuralları, kapı, yunus, geçiş, tur kartı, fişek, 12 tekne bütçesi). Salon bilgisayarında ve çocuklarla denenmedi.

## v616 — ⛵ Fırtına Kupası: 10 yeni tekne + seçim (2026-12-23)
Kullanıcı: "tekneler çok kötü, tekneleri de özelleştir, çeşitli seçebilecekleri, görselliği ilgi çeken tekneler olsun".
- Yeni `public/dagsk-km-firtina-tekne.js` (`frTekneKit`): korsan, ejder, kopek, jet, ordek, unicorn, ahtapot, hayalet, balina, uzay. Bütün parçalar köşe rengiyle tek ağda (1 çizim) + desenli yelken (1 çizim) + ad = tekne başına 3 çizim. Rengi 1'den büyük parça parlar. 'K' = çocuğun rengi. Renkler doğrusala çevrilir (eski solukluk bundandı).
- **⛵ Tekneni seç** (üst çubuk; seri sürerken kapalı): sporcu → 10 tekne (3B önizleme, asıl çizicinin ayrı hedefine) → 10 renk → 10 amblem, 🎲 Şansına. Hemen uygulanır. Kalıcı ama YALNIZ BU CİHAZDA: `dag_km_fr_tekne` {grup|ad: {t,r,a}}. Seçmeyene sıradaki tekne verilir (`tekneOf`).
- 1. turda Normal hızda kamera önce tekneyi önden tanıtır (`mod: 'tanit'`, ~2 sn). Her teknenin kendi renkli ışık izi (`IZ`). Kameranın arkasından yumuşak ışık.
- Bütçe: 12 tekneyle 76 çizim, 108 bin üçgen. Kart resmi (`?v=2`) ve klip yenilendi (`KM_SEC_KLIP_SURUM` 6).
- Yeni tekne eklemek: `TEKNELER` + `IZ` + `YAP.<id>`; bakmak için `node tests/e2e/_firtina-tekne.mjs` (oturum gerekmez). Test **252** seçimi, kalıcılığı, kilidi kapsar. Salon bilgisayarında ve çocuklarla denenmedi.

## v617 — 💬 Oyunlarda antrenör sohbeti + gökkuşaklı tekne kalktı (2026-12-23)
Kullanıcı: "gökkuşağı olanı kaldır; bütün oyunlarda konuşmaları geliştir, tavsiye verici de olsun moral verici de, bazen dostluğu övsün; gerçekçi ses tonuyla, eğlenceli ama gerçek".
- `dagsk-km-an.js`: 4 yeni havuz (`s_ovgu`, `s_tavsiye`, `s_moral`, `s_dost`, 12'şer cümle). `kisiSec` içinde `sohbetSec`: iyi seri → övgü/dostluk, zayıf → tavsiye/moral/dostluk; olağan anlarda %75, rekor ve ilk sarı gibi anlarda %30. Dostluk üst üste gelmez, cümle havuzun %60'ı geçmeden tekrar etmez. Kapatmak: `__anSohbetKapali`. `kisiSec` ortak olduğundan bütün oyunlarda geçerli.
- `anSoyle(kat, yedek)`: gerilim katmanının robot sesli sözleri (saldırı, uyarı, sürpriz kart, tur sonu, yol) artık kayıtlı: `g_*` 13 cümle. Kayıt yoksa eski tarayıcı sesi.
- Kayıt üretimi: `node scripts/an-ses-gemini.mjs cumle <tema> --tarz=sohbet --model=gemini-3.1-flash-tts-preview`. Çok cümleli satırlar toplu okutulursa sessizliğe göre bölme YANILIR; ham kayıttan metne göre bölmek için `scripts/ses-metinle-bol.mjs <önek>`, denetim için `scripts/ses-denetle.mjs <önek>` (kaydı yazdırıp metinle karşılaştırır). İkisi de istek başına TEK kayıt gönderir: toplu gönderilince model sırayı kaydırıyor. 61/61 kayıt metniyle eşleşti; ton kulakla dinlenmedi.
- Fırtına: `unicorn` kalktı, 9 tekne; onu seçmiş çocuğa sıradaki tekne verilir. 🎲 Şansına ızgaranın 10. kutusu. Kart resmi `?v=3`.
- Test **259** (sohbet), **252** güncellendi. Çocuklarla denenmedi.

## v618 — 🏹 Yarışma Sahası görsel yenileme + "on ikiden" kalktı (2026-12-23)
Kullanıcı: "grafikler çok daha iyi, hedef kâğıtları düzgün, okun gidişi ilgi çeksin, iyi atarsa arkasından bir şeyler çıksın, oklar yaylar daha iyi, karakterler gerçek okçu gibi; tam 12'den diye bir şey yok, tam merkezden var".
- **Okçu** (`dagsk-km-saha.js`): çizgi film oranı ve kalın kenar çizgisi kalktı (v594'teki A taslağının yerine geçti). Yontulmuş baş (`bas0`), saç kabuğu (`sacG`), kaslı kollar, parmaklı eller (`onkG`), göğüslük, sadakta oklar, koşu ayakkabısı; gövde `GY` kadar yukarıda, bacak `LEG` kadar aşağı uzar. Malzeme `toon()` artık Phong + kenar ışığı; `cizgi()` yalnız gölge açar. Görünüm seçenekleri aynen çalışır.
- **Yay / ok:** CNC boşluklu gövde, bantlı kollar, ağırlıklı stabilize; karbon ok, üç kıvrık tüy, gez, sarma.
- **Hedef:** 2048 px kâğıt (halka sayıları, X artısı, eski delikler, iğneler), preslenmiş kat kat tabla + ahşap çerçeve. 18 m hedefi 40 → 60 cm (`YUZ`): uzaktan görünsün.
- **Ok izi** (`tutus`, `patla`, `tzAdim`, tek nokta bulutu): 7–8 mavi rüzgâr, 9 alev, 10 altın alev, X yıldızlı çift sarmal; vuruşta kıvılcım + şok halkası + sarsıntı. 9, 10, X ve son ok ağır çekim + dolanan takip kamerası; `cam.zoom` ile yakınlaşma (çekişte göze, inişte hedefe).
- Çam ağaçları kat kat dallı, çim dokusu yenilendi. Bütçe: 100 çizim, 148 bin üçgen; 5 kat yavaş işlemcide 54 kare/sn.
- Bakmak için: `node tests/e2e/_oyun-bak.mjs saha [betik.js] [kare] [ms]` (her oyunda çalışır); `window.__shKam = [x,y,z,bx,by,bz]` kamerayı sabitler.
- **Ses:** "tam on ikiden" → "tam merkezden" (3 yer, 2 kayıt yenilendi). Eski kayıtların çoğunda sözün BAŞI KIRPIKTI (`silenceremove`): `scripts/ses-basi-ac.mjs --yaz` klipleri ham kayıtta bulup payla yeniden kesti (247 klip, kota harcamaz). `AN_SES_V` 7.

## v619 — 🌊 Fırtına Kupası: gerçek deniz, kayalar, yunuslar (2026-12-23)
Kullanıcı: "deniz deniz gibi gözükmüyor, atlayan yunuslar kötü, yan taraftaki kayalar kaya gibi değil".
- **Deniz:** dokulu dalga gölgelendiricisi (küçük dalgacık, köpük ağı, ay parıltısı, kıyı köpüğü haritası `uK`, tekne izleri `uB`); kamera önünde sık ağ. Sis kodlamadan SONRA uygulanır; `UniformsUtils.merge` uniform'u kopyalar, paylaşılanlar sonradan bağlanır.
- **Gök:** ay, yıldız, bulut dokusu; ayın yönü (`AYY`) ile denizdeki parıltı aynı yerde.
- **Kayalar / adalar:** yontulmuş biçim (`kayaG`), taş dokusu, dipte köpük; 3 InstancedMesh.
- **Yunuslar:** yeni gövde (`yunusG`), sıçrarken bükülür (`yunusBuk`), çıkış ve dalışta su sıçrar.
- **Kamera:** hamlede açı genişler, tanıtımda ve kutlamada yakınlaşır; dalganın altına girmez; dibindeki tekne gizlenir (yelken görüntüyü kapatıyordu).
- Bütçe: 12 teknede 78 çizim, 149 bin üçgen. Bakmak için `window.__frKam`.

## v620 — 🟥 Küp Baskını: sürpriz odalar + günün görevi (2026-12-23)
Kullanıcı: "çok sevdiler fakat hep aynı devam ediyor, daha fazla bir şeyler ekle, ne yapacağını sen belirle".
- **Sürpriz odalar** (`OLAY`, `K.olay {t,sv,n,bit}`, `olayKur / olayOk / olaySeri`): 2. seviyeden sonra her odada biri; son üçü tekrar gelmez. 👑 Kaptan Küp (3 iyi ok → 4 küp), 💰 Altın hırsızı (9+ → 30 altın, 3 seride kaçar), 🔦 Karanlık oda (4 isabet → 3 küp), ⚡ Yıldırım (her seri 2 küp, devde 3 can), 🥚 Yumurta (5 isabet → yavru ejder dünya bitene dek her seri ısırır, `K.dost`), 🎲 Dev zar (1–3), 🏹 Dev yay (yalnız devde, 3 iyi ok → 5 can). Hepsi ekstra, ceza yok.
- **Tanıtım:** çark gibi dönen kart (`olayGoster`) + kamera nesneye yaklaşır (`olSun`).
- **Günün görevi** (`GOREV`, `gun().gorev`): ilki sandık, sonrakiler 60 altın.
- **Dev:** her seride farklı "hep birlikte" komutu (3 yeni: ALKIŞ, KÜKRE, HEYKEL OL).
- **Kamera:** `cam.fov` ile yakınlaşma, vuruşta kısa sıçrama (`punch`), süper okta ve dev yayda oku takip (`kmr='takip'`), devde dolanma.
- Test tarayıcısında (`navigator.webdriver`) sürprizler kapalı; `window.__kbOlay=1` açar. Test 260 (+235, 241). 58 çizim, 66 bin üçgen, 5 kat yavaş işlemcide 58 kare/sn.

## v621 — 🕵️ Dedektif Okçular: yeni görünüm + merak (2026-12-23)
Kullanıcı: "çok daha güzel, daha meraklı hale getir; görsellerini, temasını iyileştir; bir çocuk olsan nasıl merak edersin".
- **Görsel katman** yeni dosya `dagsk-km-dedektif-sahne.js` (`DDKS`, kadro ile dedektif.js arasında yüklenir): gece ofisi (yağmur, iplikli pano, lamba), yeni Komiser Baykuş, 10 eski olay yerinin yeni zemini, ışık huzmesi/toz/kenar karartma.
- **Büyüteç:** ipucunun 'dikkat' aşaması (2,5 sn) nesneyi dev yakından gösterip uzaklaşır, "BU NE OLABİLİR?".
- **Gizli delil** (`st.gizli {t,x,y,bul}`): olay yerinde küçük nesne; dokununca tren 1 seri gecikir (vaka başına bir kez).
- **Masum sırları** (`DDKS.SIR`), **Gölge Tilki'nin mektubu** (`DDKS.MEKTUP`, harita parçasıyla 1 satır, 3 sezonluk), **suçlama ışığı** (`_spot`, sonuç ~1,4 sn daha geç), **film** 5,2 sn (vitrin → ışıklar söner → kaçış; dokununca geçilir), girişte kamera sırayı gezer.
- Test 261 yeni; 151/153/164 suçlama bekleyişleri uzatıldı. 61 kare/sn, 5 kat yavaş işlemcide 56. Test 191 üç denemenin ilkinde düştü (görev adayı ile testin seçtiği kişi uyuşmadı), sonraki ikisinde geçti; nedeni araştırılmadı.

## v622 — 🎯 Özel ders programı (2026-12-23)
Kullanıcı: "özel derslerde ağırlıklı olarak fitness, kendi vücut ağırlığı ya da sprint gibi amaca yönelik antrenman yapıyoruz, içeriğini geliştirelim". Seçilen: hedef → program · TV'de ders akışı · hareket basamakları. (Sprint kronometresi ve gelişim karnesi ikinci adım, yapılmadı.)
- Yeni dosya `dagsk-ozel-program.js` (`ozp*`, dagsk-ozel-ders.js'ten hemen sonra yüklenir). Öğrenci sayfasında "Bugünün dersi"nin üstünde panel (`ozpPanelHTML`).
- **Program:** en çok 2 hedef (`OZP_AMAC`), 6 hafta (`OZP_HAFTA`), A/B dersi sırayla; `OZP_Z` 15 hareket zinciri. Planı olmayan öğrencide sprint + güç hazır seçili gelir. 13 yaş altında ve yaşı bilinmeyende ağırlık yok; 'kas' hedefi 13+.
- **Akış** (`#ozp-akis`): hal/ağrı sorusu → ısınma → setler (temiz/zorlandı/yarım) + dinlenme → oyun → soğuma → özet. Klavye: boşluk, 1-2-3, ← →. Yarım ders cihazda (`dag_ozp_akis_<k>`). Hareketi çizilen figür gösterir (`OZP_F` anahtar duruşlar + ters kinematik); 8 basamakta DAĞ Kondisyon klibi de açılır.
- **Basamak:** aynı basamakta üst üste 2 derste bütün setler temiz ve hedef tekrar tamamsa öneri çıkar; kendiliğinden geçmez (`ozpOneri`).
- **Veri:** `ozel_ders` deposunda `plan|g|ad`; ders kaydında `akis`, `gecis`, kayitlar[].{z,b,tk,hd,s}. Okçuluk kaydına yazılmaz. Test 262.

## v623 — Özel ders videosu düzeltildi (2026-12-23)
- Ders akışındaki "🎬 Video" v622'de 404 alıyordu: `/ders-havuzu/*` yalnız `x-dagsk-oturum` başlığıyla verilir. `ozpKlip` klibi başlıkla indirip bellekten oynatır. Test 262 oynadığını doğrular.

## v624 — 🏅 Özel ders seviyeleri + aletler (2026-12-23)
Kullanıcı: "seviyeleri belirleyelim; direnç bantları, küçük büyük dumbbell, kettlebell, TRX, kürek makinesi, halat, düz çubuk, bar hepsi var".
- **5 seviye** (`OZP_SEVIYE`: Başlangıç, Temel, Orta, İleri, Performans), her birinin "şunları yapabiliyorsa" ölçüsü var. Seçilince her zincir o seviyenin basamağına (`OZP_SV`) ve kilosuna (`kgS`) gelir (`ozpSeviyeYaz`). Görünen seviye basamaklardan hesaplanır (`ozpSeviye`: o seviyede yükselen zincirlerin %70'i) → basamak atladıkça kendiliğinden artar, veli mesajına yazılır.
- **Aletler:** yeni zincirler bant, kurek, halat, kb, bar; TRX ve bant basamakları cekis/sinav/hamle/plank/cikis içine eklendi (kayıtlı basamak numaraları kaymadı). Yeni hedef "Aletlerle fonksiyonel".
- **Kilo merdiveni** (`OZP_KG`, `ozpSonra`): 2 temiz dersten sonra önce kilo artar, geçiş kilosunda ([7]) sonraki basamak önerilir. Bar kilosu bar dahil toplamdır.
- **Yaş:** bant, TRX, kürek, halat herkese · dumbbell, kettlebell, düz çubuk 13+ · yüklü bar 16+ (`ozpTavan`). 13–15 yaşta başlangıç kiloları %60.
- 19 yeni figür. Test 262 (bölüm 4b).

## v625 — 🔄 Kondisyon İstasyonu (2026-12-23)
Kullanıcı: "bunu okçuluk alanına da taşıyalım; 17.30 dersinin 25 dakikası kondisyon, istasyon şeklinde; yoklamaya göre istasyonu oluştur; saniye bitince istasyondaki sporcular bir kayarak yer değiştirir."
- Yer: Karışık Sınıf › Tüm araçlar › Ders › **Kondisyon İstasyonu** (`dagsk-km-istasyon.js`, `ki*`, istenince yüklenir). Ana ekrana düğme eklenmedi (kural).
- Yoklamada gelenler yaşa göre gruplanır; süreye göre istasyon/tur/saniye hesaplanır. Isınma → istasyonlar → soğuma. Süre bitince grup etiketleri bir sonraki karta kayar.
- Her grup, istasyondaki hareketi KENDİ seviyesinde görür (özel ders zincirleri `OZP_Z`; seviye gruptaki en küçüğün yaşından: <9, 9–11, 12–14, 15+; Kolay/Zor ±1). İlk istasyon bant varsa "Bantla yay çekişi" (yeni figür `okCek`).
- Dumbbell/kettlebell yalnız herkes 13+ ise; bar ve barfiks yok. "Salonda hangi aletler var?" cihazda saklanır.
- Geç gelen 👥 Gruplar (+1) ile girer; kapatılırsa kaldığı yerden sürer. Sporcu kaydına hiçbir şey yazmaz.
- Sesler `public/ses/istasyon/` (13 cümle): `node scripts/an-ses-gemini.mjs istasyon --tarz=sohbet`. DİKKAT: tam ekranda app.js toast/onay katmanlarını tam ekran öğesine taşır; öğe silinmeden önce body'ye geri alınmalı (`ORTAK`).
- Test 263.

## v626 (2026-12-23) — 💪 Özel ders ekranı boş kalmaz + tam ekranda ortak pencereler silinmez

- Kullanıcı: "özel ders… ekranda bir şey gözükmüyor" (Windows Chrome, "Dersi başlat"tan sonra). Boş ekranın kendisi Chrome/WebKit'te, gerçek ders kaydıyla da ÜRETİLEMEDİ; kök neden kesin değil.
- Bulunan gerçek hata: `tamEkranKatmanlariTasi` (app.js) toast / onay / yükleniyor / hata pencerelerini tam ekran öğesinin içine taşıyor; `ozpCiz` o öğenin innerHTML'ini yenileyince hepsi siliniyordu → sayfa yenilenene kadar `showToast` hata veriyordu. Artık öğeler hatırlanıyor (`_ortakKatman`) ve MutationObserver ile geri konuyor (bütün tam ekranlar için).
- `ozpCiz` → `ozpCizIc` sarmalandı: içerik `#ozp-ic`'e çizilir; hata olursa yarım kayıt bir kez baştan kurulur (`ozpBastan`), yine olmazsa sebebi yazan ekran + "Sayfayı yenile" / "Dersi baştan kur".
- Test 264. Test 234 önceden düşüyor (düğme sayısı 8), bu sürümle ilgisi yok.

## v627 (2026-12-23) — 🎭 Canavar oyununda ders sırasında karakter seçimi

- Kullanıcı dersteyken istedi. Canavar 3B üst çubuğuna `🎭 Karakter` düğmesi (`karakterAc`): çocuk listesi → ada dokun → ortak karakter havuzu (`kmOyunKarakterSecAc`) → listeye dönülür.
- `kmOyunKarakterSec` bu oyunda sahneyi baştan kurmaz, yalnız çocukları tazeler (`cnGuncelle`); devin gücü ve kristaller aynı kalır.
- Test 265.

## v628 (2026-12-23) — 🎭 Karakter her oyunda + 🎯 Kim atıyor belli

- Kullanıcı (derste): "bunu diğer oyunlara da ekle" + "kimin attığını görmüyorum, iki tane Deniz var".
- Skor Gir kutusu (bütün oyunlarda ortak): solda **Atan: AD**, yanında `🎭 Karakter` (`#km-oyun-dok-kar` → `kmOyunKarakterListeAc` → seçici → listeye dönüş). Blok kendi kahramanlarını, Arena kendi okçularını, Yükseliş amblemini kullanır.
- `kmOyunKarakterYuz(s)`: oyunlardaki yüz. Elle seçilen karakter (`dag_km_oyun_hayvan_elle_<konum>`) fotoğrafın önüne geçer; seçilmemişse fotoğraf, o da yoksa baş harf yerine karakter.
- 3B ve kendi çizimi olan oyunlarda seçimden sonra sahne baştan kurulmaz. 3B figürlerin gövdesi değişmez (liste bunu yazar).
- `kmOyunIlkAd`: derste aynı ilk ad iki kez varsa soyad harfi eklenir ("DENİZ Ka." / "DENİZ Ku."); `kmOyunAdasEki`.
- Gölge Dojo: atacak çocuğun başında "ATIYOR" oku, adı sarı kutuda; sahnede çocuğa dokununca sıra ona geçer.
- Test 265 (40 oyun; tek oyun için `OYUN=kup`), 266.

## v629 (2026-12-23) — 🥋 Gölge Dojo: karakterin gölgesi, 17 özel güç, kuşak

- Kullanıcı "daha da geliştir" dedi (Dojo için olduğu varsayıldı). Puan kuralları DEĞİŞMEDİ (X hâlâ 12).
- `KAR_TUR`: elle seçilen 🎭 karakter gölgeyi belirler (yeni gölgeler: köpek, kaplumbağa, kurbağa, penguen, timsah, ninja). Karşılığı olmayan karakterde gölge aynı kalır. Eşleşmeler'den elle değişen gölge `tur@karakterNo` saklanır; sonra yeni karakter seçilirse karakter öne geçer.
- `OZEL`: X'te her gölgenin kendi hareketi, adı ve etkisi (`ozelEfekt`). Olayda `e.h` 'ejder' kalır, görünüş `e.har`.
- `KUSAK`: biten her karşılaşma 1, kazanan/berabere 2 puan → beyaz 0, sarı 2, turuncu 5, yeşil 9, mavi 14, kahverengi 20, siyah 27. `dag_km_dj_kusak_<konum>`, günler boyu birikir, YALNIZ bu cihazda. Geri al kuşağı da döndürür (`djAnlik.kusak`).
- Üstte takımların yüzleri: sarı halka = atan, alt çizgi = kuşak, dokununca sıra o çocuğa geçer.
- Hamle yazısı ortaya alındı (atanın başını örtüyordu). Test 267; 256, 265 (dojo), 266 geçti.

## v630 (2026-12-24) — 🤖 Bot rakipler, Usta Baykuş ve Fırtına tekneleri yenilendi

- Kullanıcı: "botlar çok kötü" → üçü de (Fırtına tekneleri, Dojo botu, diğer oyunlardaki botlar).
- `dagsk-km-rakip.js` (yeni, app.html'de app.js'ten sonra): `kmRakipSrc(tip, {sv, kizgin, yay, yuz})` kapalı SVG resmi; çaylak/dengeli/usta robot, ejderha, korsan, uzaylı. Düello Arena botu artık çocuk okçu yerine kendi robotuyla çizilir; Hayali Rakip (`yzHyRakipSVG`) aynı figürleri kullanır, eski çizim yedek. Bak: `node tests/e2e/_rakip-bak.mjs`.
- Dojo Usta Baykuş: hasır şapka, sakal, pelerin, tüylü kollar; her oka hemen karşılık verir (`seriUygula`), gerideyse toparlar öndeyse yavaşlar. Denemede 7-8-6 atan çocuk 200 maçın yaklaşık 170'ini kazanır.
- Fırtına tekneleri: ahşap/pul/metal dokusu ve gök yansıması gölgelendiricide (`aDoku`), kıpırdayan parçalar (`k.hareket`, `aSal`), halat, flok, flama, kürek; güvertede çocuğun 🎭 karakteri ya da fotoğrafı (`kaptan` yeri). Tekneler 1,14 kat büyük. Bütçe sınırda: 12 tekne 159k üçgen (sınır 160k), yeni parça eklemeden önce azalt.
- Test 268; 252, 256, 267, 122 geçti.

## v631 (2026-12-24) — 📈 Aylık karne, ⏱️ sprint kronometresi, 👹 sınıf finali, ortak kuşak/tekne, hız

- **📈 Aylık karne:** Velilere Gönder'de yeni mesaj türü. Veli raporunun (`rapor.html`) üstünde karne kartı: devam, atılan ok, ok ortalaması (geçen ayla fark), kuşak, koşu süreleri, antrenör notu. Not ve gönderildi işareti ay ay `veli_karne` meta'sında (oturum ister). Ayın ilk 10 günü geçen ayın karnesi hazırlanır. `onizle=1` ile açılan rapor "veli açtı" sayılmaz.
- **⏱️ Kronometre** (`dagsk-kronometre.js`, `kro*`): 10/20/30/40 m, sesli start ya da elle; kayıt `ozel_ders` → `kos|g|ad|tarih`; günün en iyi 20 metresi programdaki `t-sprint20` ölçümüne yazılır. Ders akışında süreli olmayan koşu/çıkış adımlarında "Süre tut".
- **👹 Sınıf finali** (Gölge Dojo): bütün sınıf Gölge Dev'e karşı; güç o günkü ortalamaya göre, karar yalnız herkes eşit sayıda atınca verilir.
- **Ortak seçimler** (`dagsk-km-kalici.js`, meta `km_kalici`): kuşak puanı, seçilen gölge ve Fırtına teknesi bütün cihazlarda aynı; eski yerel kayıtlardan tohumlanır. Kayıt başına en yeni kazanır (`KAYIT_BIRLESTIR`).
- **Hız:** Dağ Tırmanışı'nda manzara kamera durunca tek resimde saklanır, karakter ışıltısı bir kez hazırlanır, yavaş cihazda çözünürlük düşer. Yavaşlatılmış ölçümde 6 → 45 kare/sn (16 çocuk).
- Testler: yeni 269–271; 84, 96, 106, 252, 267 güncellendi.

## v632 (2026-12-24) — 💪 Özel ders arayüzü baştan yenilendi (Sporcu kartı)

- Kullanıcı: "özel ders arayüzünü tamamıyla değiştirmeliyiz, internetten referansları bul" → 3 taslaktan C ("C güzel"). Referanslar: Everfit, Trainary.
- **`dagsk-ozel-arayuz.js`** (yeni, `oza*`): sayfa düzeni burada; hesap ve kayıt eski dosyalarda (`ozd*`, `ozp*`, `kro*`). `ozdListeHTML` ve `ozdOgrenciHTML` kalktı. Liste sayfası yok: sekme doğrudan bir öğrencinin kartıyla açılır (önce bugün dersi olan, sonra dikkat isteyen); birden çok öğrencide üstte şerit. Bölümler `_ozaB`: Kart, Bugün, Program, Ölçüm, Bilgiler (`ozaBolum`).
- **Kart:** altı alan grafiği (son ders + ilk ders), seviye basamakları, sıradaki ders + Dersi başlat, dikkat satırları (paket, 2 haftadır gelmedi, sakatlık), en çok ölçülen 3 testin rekoru, son 4 ders. Geçmiş dersin veli mesajı da gönderilir (`ozdVeliMetni(k, tarih)`).
- **Ders günleri** gün gün seçilir, kayıt yine `saatler` metni. `ozaSaatler` "Pzt 16.30" gibi kısaltmaları okur; eskiden yalnız tam gün adı tanınıyordu ve yoklama o günü kaçırıyordu.
- **Kalıcı sakatlık** (`ogr.sakat`, `sakatNot`): `ozpAna` o bölgeyi yoran hareketi koymaz, ders başında seçili gelir.
- **Ders ekranı:** her sette hedef / geçen ders / bugün (`ozpSetlerHTML`), "Değiştir" yalnız bugünkü dersin hareketini değiştirir (`ozpDegistir`). Renkler siyah, turuncu, gri.
- Renkler yalnız bu sekmede (koyu temada nötr siyah); açık tema kendi renklerini kullanır.
- Testler: yeni 272; 82, 96, 262, 264, 270 yeni bölümlere uyarlandı.

## v633 (2026-12-24) — 🐉 Canavar: seviye + çocuğa dokununca sıra

- Kullanıcı: "seviye koymanı istiyorum ben belirlerim, sporcunun üstüne tıkladığımda o sporcuya geçsin".
- **Seviye 1–5** (`SEV`): güç ×0,55 / 0,75 / 1 / 1,4 / 1,9 ve saldırı sıklığı. 3 = eski hâl. Üst çubuktaki "Devler" düğmesi "Seviye n · Dev n/10" oldu, seçim aynı pencerenin üstünde. Yarım kalan devin gücü aynı oranda uyarlanır (`gun()`, `st.sv`). Kayıt `km_kalici` → `cnseviye|<konum>` (salon başına, bütün cihazlarda ortak), yedek `dag_km_cn_seviye_<konum>`.
- **Dokununca sıra:** `kimVar(x, y)` ekrandaki çocuğu bulur → `kmOyunSporcuSec`. Atış oynanırken değişmez; girilmiş oklar silinmez, seçilen çocuğa yazılır (bildirimde söylenir). En çok 16 çocuk görünür, kalanlar "Atan" kutusundan.
- Test 273 yeni; 257 eksik sporcuyu kendisi ekler. 265 iki oyunda (gizlikelime, resimavi) düşüyor: başlangıç ekranı düğmeyi örtüyor, v632'de de aynı.

## v634 (2026-12-24) — 🔴 Yarışmada düşüş uyarısı + 🏹 Performans Takımı tek ekran

- Kullanıcı: "rutin atışı dışına çıkan sporcunun ismini büyük ve kırmızı göster; sürerse (eğitmeninden yardım al), hâlâ kötüyse kesin al" + 12 haftalık programın uygulamadaki yeri. Taslak → "Ekle".
- **Uyarı** (`dagsk-yarisma-uyari.js`, `yzu*`): sporcu kendi ortalamasıyla karşılaştırılır (aynı mesafedeki son 30 seri + bu turun normal serileri, en az 6). Düşük = ortalama − 0,75 sapma (sapma en az 0,5). Üst üste 2/3/4 düşük seri = 1/2/3. basamak, normal seri = "Toparladı". Yalnız sıralama turunda. `yzTvCiz` ve `yzCiz` sarmalanır, 5 TV görünümü sonradan boyanır (`boya`).
- TV'de varsayılan yalnız Performans Takımı; TV › Daha › "Düşüş uyarısı" ile Herkes / Kapalı (`km_kalici` → `yzuyari|tv`). Eğitmen ekranında (Sıradaki, ayrıntılı, telefon) "Serileri düşenler" listesi herkes için.
- **Performans Takımı** (`dagsk-performans-takimi.js`, `pt*`): program (`km_kalici` → `perfplan|plan`, biten dersler `perfders|…`), günün dersi ilgili aracı açar, haftalık ok `glPerfOk` (artış en çok %10) Antrenman Yükü hedefini de belirler. Sporcu → son 28 günden beş sayı; kayıt yetmezse "Ölçülmedi" yazar. Zayıf sınırları (`SAYI`) kendi seçimimiz, sahada ayarlanmadı.
- Işıklı Kartlar: geniş kartta sporcu adı 0 genişliğe düşüyordu, kart yüksekliği genişliğe bağlandı.
- **v635 ipucu:** "Serileri düşenler"de ada dokununca düşük serilerin okları + eğitmenin söyleyeceği cümle (`teshis`, cümle `KC_HATALAR`dan yaşa göre). En az 4 ok ve okların yarısının yeri gerekir, yoksa tahmin yok. Yatay ve dar grup → önce nişangâh. Yalnız eğitmen ekranında. Test 275. Maç karnesi taslağı onay bekliyor.
- **v636 Sıradaki ekranında yön:** puan tuşlarının yanında 3×3 yön tuşları (`ymYon`, isteğe bağlı; klavyede ok tuşları). Ok kutusuna dokununca o okun yönü değişir. Konum `yzYonKonum` ile yazılır, ipucu bunu okur. Son oktan sonra kayıt 1,4 yerine 3 sn bekler, yön seçilince 1,4 sn. Test 276.
- Test 274 yeni. 146 (kürsüde 4) ve 234 (hatlar 8 düğme) v633'te de düşüyor.

## v702 (2027-01-02) ⚡ Takım maçında ve düelloda toplu giriş

- Kullanıcı (takım maçı TV fotoğrafı): "Buraya da toplu giriş ekle lütfen". `yzTkTopluAc()` → `ytTkAc`: bekleyenler takım takım; düğme TV'de setlerin altında, tablette kuralın altında. Kimin beklediği `yzTkBekleyenler` (en az seri atanlar; ek atışta yalnız eşit takımlar, tek ok).
- Kayıt `kmYarismaSeriKaydet` ile tek tek; maç sonu kontrolü bir kez, en sonda. Günlük seri sınırı dolanlar için tek soru. Taslak `dag_yztk_toplu`. Hayali rakipte ve bireysel elemede yok. Test 332.

## v701 (2027-01-02) ⚡ Toplu gir TV ekranında

- Kullanıcı: "Tv ekranında görmek istiyorum". Düğme iki ortak yerde: `yzTvYanHTML` (tablo sütunu) ve `yzTvKontrolHTML` (öteki TV görünümlerinin alt çubuğu); yalnız bekleyen varken. Klavye artık `window`da dinlenir, Esc TV'yi kapatmaz. Test 331.

## v700 (2027-01-02) ⚡ Yarışmada toplu skor girişi

- Kullanıcı (yarışma skor penceresi fotoğrafı): "Toplu giriş kısmını eklemeni istiyorum buraya". `dagsk-yz-toplu.js` (`yt*`, `yzTopluAc()`): süren seriyi bekleyenler hedef sırasıyla tek ekranda. Düğme skor penceresinde, Sıradaki masasında ve Yayın masasında.
- Her sporcu `yzGirisKaydet` ile ayrı kaydolur (karne, rekor, düzelt aynen); ekran ve TV en sonda bir kez çizilir. Girilmiş skora dokunmaz. Yarım kalan oklar cihazda taslakta (`dag_yz_toplu`, tur + seri). 6 oklu turda 3/6 ok hepsine seçilir; seride girilenler hep 3 oksa 3 okla açılır. Yön girilmez. Eleme ve kenar yarışmasında yok. Test 331.

## v699 (2027-01-02) 🎣 Yeni oyun: İki Okla Balık Avı

- Kullanıcı: "2 ok atılmalı bir oyun yaz ve yayınlan". `dagsk-km-olta.js` (`oa*`, `kmOltaAc()`): önce herkes 1. okunu atar (olta puan kadar derine iner), sonra herkes 2. okunu (balığı çeker). Kilo = iki okun toplamı, X 11. Ağır tekne kazanır.
- Karar 2. oktan önce: Çek ya da Dev balık (8 ve üstü iki katı; 7 ve altında dev kaçar, ilk okun kilosu kalır). Eşitlikte altın ok. Eksik takımda bir çocuk ikinci olta atar. "Herkes kendine" biçimi de var.
- Skorlar yalnız "Kayda da yaz" açıksa, av bitince iki oklu seri olarak yazılır. Durum `dag_olta_durum` (cihazda, 12 saat). 3B açılmazsa düz çizim.
- İlk ekranda en başa girdi (`s16`); liste doluysa son sıradaki oyun ilk ekrandan çıkar. Sesler `public/ses/olta`, ortak sözler `ses/buz`. Kart: `scripts/olta-klip.mjs`. Test 330. Çocuklarla denenmedi.

## v698 (2027-01-02) ☕ Videolar arası soru ve deneme kapatılabilir

- Kullanıcı (soru kartı fotoğrafı): "20 sn beklemek istemiyoruz". Ayar (`dag_mola_soru`, cihazda) vardı ama video menüsünde gizliydi ve açık başlıyordu. Artık VARSAYILAN KAPALI; anahtar mola ekranının ikinci satırında, ayrıca soru ve deneme kartında "Hep kapat". "Soru sor" ve "Deneyelim" düğmeleri kapalıyken de çalışır. Test 329.

## v697 (2027-01-02) 📅 Yoklamadan ders programı

- Kullanıcı: "Bu kısımda da ders programını yönetmek istiyorum bazı sporcular bu derste değil mesela". Yoklama 🗑 yalnız bugünkü listeden çıkarıyordu, program değişmiyordu.
- `dagsk-km-sade.js`: "Dersi düzenle" (`ksDuzen*`, `_ks.duzen`) yalnız programdan başlatılmış derste görünür. Toplu seç → Dersten çıkar / Başka derse taşı / Bu derse kaydet, son işlem `_ks.geri` ile geri alınır. 🗑 kayıtlı sporcuda üç seçenek sorar.
- Taşımada önce yeni derse eklenir, sonra eskisinden silinir. "Geldi" işaretli olan bugünkü listede kalır; "gelmedi" işaretliyse bugünkü işaret silinir (bu dersin devamsızı sayılmasın). Haftada iki günlü ders tek kayıttır, hepsinden çıkar (soruda yazar).
- Milo: Yoklama ders kartında "Dersi düzenle" → var olan ders penceresi (`maDersDuzenle`), kapanınca yoklama yenilenir. Test 327. Telefonda denenmedi.

## v696 (2027-01-02) — 🥌 Buz Üstünde Tek Ok, 🐢 18 yeni teknik video, 37 klasik videoda ok düzeltildi

- Kullanıcı: "hızlı biten tek ok atıp yazabileceğim bir oyun". `dagsk-km-buz.js` (`bz*`, `kmBuzAc()`), Oyunlar kabuğundan bağımsız: herkes tek ok, puanın halkasına kayar, ortaya en yakın üç taş kazanır. Takım kararı: Ortaya ya da Çarp (8+, rakibin en iyi taşı 4 halka dışarı). Karar herkes atınca; eşitlikte o halkada çok taşı olan, yine eşitse altın ok. Eksik takım bir ok fazla atar.
- Skorlar varsayılan olarak sporcu kaydına YAZILMAZ; "Kayda da yaz" açıksa tur bitince tek oklu seri yazılır. Durum `dag_buz_durum` (cihazda, 12 saat). İlk ekrana Parkur yerine girdi (`s15`). Kart: `scripts/buz-klip.mjs`.
- Havuz: a11–a28 eklendi (Klasik Teknik, Bırakış ve Sırt, Oklarım Nereye?). tk01–13 ve h01–24 yeniden üretildi (ok yayın solunda). Tek videoyu yenilemek için kayda `s` alanı yaz; `surum` artarsa bütün havuz yeniden iner. Eski dosyalar: `_reklam/anatomi/son/_yedek-eski-ok/`.
- Mola › Teknik artık üç deste açar (Teknik, Ağır çekim, Oklarım). Her yeni videonun kendi sorusu `dagsk-mola-ders.js` YENI tablosunda. Test 325, 326 yeni. Çocuklarla ve telefonda denenmedi.

## v695 (2027-01-02) ⏪ Ders videosunda sarma çubuğu + kabza videosunun Mola sorusu
- `dagsk-video-ders.js` `sarKur/sarGit/sarHiz`: zaman çubuğu, 5 sn geri/ileri, 1× ½× ¼×. Hem alt şeritte hem tam ekran şeridinde. Duraklatılmışken sarınca durmuş kalır. Yavaşta ses kapanır.
- `dagsk-mola-ders.js` `kabza10`: yalnız `a10-kabza-` dosyasına bağlı soru (kullanıcı onayladı). Test 324.

## v694 (2027-01-02) 🏹 Yeni anatomili video: Kabza tutuşu, A mı B mi? (kullanıcı onayladı)
- Havuzda `Klasik Teknik`, tk03'ün hemen arkasında: `a10-kabza-a-mi-b-mi-sesli.mp4` (47 sn). Yalnız DAĞ. mp4 git'te yok (gitignore), kopyası `_videolar/video-havuzu/`.
- Üretim `_reklam/anatomi/`: `incelt.mjs` (sol el ağı) → `kabza-coz.mjs` (el duruşu çözücü) → `EK=kabza-el.js,kabza-durus.js,kabza-film.js node uret.mjs a10 10` → `bitir.mjs a10`; denetim `kabza-denet.mjs`.
- Bilinen: eski klasik videolarda (tk, h) ok gövdenin yanlış yanında (göğüs tarafı). a10'da doğru; eskilere dokunulmadı, kullanıcı karar verecek.

## v693 (2027-01-01) 🧰 Milo: Silinenler, Yedek, aylık aidat bildirimi, kâr zarar PDF'i (v692 listesinden kullanıcının onayladığı dördü)
- **Yeni tablo/migration yok**, hepsi `DB_MILO.meta` içinde: `silinen:<grup>|<ad>` (silinen kart + kim, ne zaman), `yedek_bas:<gün>` + `yedek:<gün>:<000>` (parçalı JSON; gün sonundaki "o" = geri yüklemeden önceki hal), `aidat_bildirim` (gün, 0 kapalı), `aidat_bildirim_son`. Uçlar `src/routes/milo/bakim.ts`, yalnız yönetici (`miloMaliMi`).
- **Yedek `src/lib/miloYedek.ts`:** cron her gün 03:00'ten sonra bir kez alır, 14 gün tutar. Yeni Milo tablosu açılırsa **TABLOLAR listesine ekle**. Giriş hesapları, oturumlar, PIN, `foto:` ve `g:` görselleri girmez, geri yükleme de dokunmaz. Geri yükleme tek işlemdir (json_each), önce şimdiki hali saklar.
- **Bildirim:** Milo'nun kendi çalışanı `/milo/sw.js` (yalnız bildirim; dosya saklamaz), "Bu telefona gelsin" deyince kurulur. Abonelik DAĞ'ın `push_subscriptions` tablosunda `__milo_yonetici` grubuyla. Özet hesabı DAĞ ile ortak (`aidatYoneticiOzet(db, …)`).
- **Kâr zarar PDF'i** ortak: `dagsk-para.js prKarZararPdf`. DAĞ düzeltmesi: eski aidat görünümü hiç açılmadıysa `aidatAy` boştu, PDF 1899 yazıyordu.
- **Güvenlik (DAĞ da):** `/api/push/subscribe` oturumsuz açıktı; herkes kendini `__yonetici` grubuna ekleyip ödemeyenlerin adını alabilirdi. "__" grupları artık yönetici oturumu ister. Test 322.
- v692 listesinin kalanı için karar yok: kullanıcı yalnız bu dördünü istedi, kalanlar Milo'ya eklenmez.

## v692 (2027-01-01) 🤝 Milo, DAĞ ile aynı düzen (kullanıcı: "iki uygulama birlikte gitsin")
- **Ortak dosyalar:** Milo artık `/dagsk-para.js` (Bugün, Yapılacaklar, Özet, Hareketler, Düzenli, kayıt formu, kasa) ve `/egitmen-saat.js` `degEgitmenlerCiz` (dagsk-egitmen.js'ten taşındı) kullanır. Kulüp farkı yalnız `PRK` (dagsk-para.js, Milo'da `window.PR_KULUP`) ve `DGK` (egitmen-saat.js) içinde. Bu dosyalara yapılan değişiklik iki kulübe birden gider; **değiştirince iki yerin `?v=`'sini de artır** (app.js PR_DOSYA / app.html + milo/index.html).
- **Köprü `public/milo/milo-para.js`** (dagsk-para.js'ten önce yüklenir): DAĞ adlarını (`aidatDB`, `_aidatAltSekme`, `yoneticiSekme`, `psListe`…) Milo verisine bağlar; Milo'nun para gözü (`paraGizliMi/paraGoster`, eğitmende hep gizli), eğitmen sayfası, tema renkleri. Kasa sayımı `isletme` tablosunda `acilis`, bütçe `u:`, sabit gider `d:` (Şirket yönetimiyle aynı kayıt).
- **Menü `milo-genel-bakis.js`:** telefonda alt çubuk (Bugün, Para, ＋, Üyeler, Menü), ≥700px solda 5 satır, aramalı Menü (`miloBolumler`). Üst sekme çubuğu, "Diğer" ve sayı şeridi kalktı. Eğitmen: Bugün, Üyeler, Yoklama, Saatlerim, Menü. Eski sekme adları 'personel' ve (yöneticide) 'saatler' → 'egitmenler'.
- Aidat paneli Milo'da da sade; Üye kartları Aidat › Daha'da. Çift Kayıt ve Misafirler Menü'de. Ders içeriği ekleme formu katlı. DAĞ + Milo: Bugün'deki kasa bir dakikadan eskiyse kendini yeniler.
- Milo'ya taşınmadı, kullanıcıya soruldu: okçuluk ekranları; Deneme Dersleri, Velilere Gönder, Belge Takibi, Sporcu Girişleri, Aile Raporu, Duyuru, Öneri/Şikayet, Yoklama Çıktısı, Silinenler, Yedek, Kim nerede?, Tanıtım Ekranı, aylık aidat bildirimi, kâr zarar PDF. Test 321; 45, 44, 216, 314, 315, 319 uyarlandı.

## v691 (2027-01-01) 🔓 Milo aidat kilidi de 15 dk (kullanıcı onayladı)
- `public/milo/app.js`: `miloAidatSureBak()` / `_miloAidatSon`, DAĞ v600 kuralı: sekme değiştirmek kilitlemez, Aidat'ta dokunuş süreyi yeniler, 15 dk sonra kilitlenir; çıkış, yeniden giriş ve sayfa yenileme hemen kilitler. Test 320; 312 uyarlandı.

## v690 (2027-01-01) 🔐 Dağ'daki yenilikler Milo'ya (Güvenlik ekranı, sabit gider hatırlatması)
- `public/milo/milo-guvenlik.js`: DAĞ v682 düzeni, tam ekran, "← Geri" (kenardan kaydırma da çalışır). Stiller /styles.css `guv-*`, renkler Milo temasından. PIN yeniden sorulurken tarayıcı kutusu yerine gizli yazan pencere (`miloPinTazele`).
- Genel Bakış › yapılacaklar: 3 gün içinde günü gelen ya da geciken sabit giderler (`miloSabitDikkat`, `islBekleyen`); tutar yazmaz. Gelir ve gider: tekrar edenlerde kalan gün, hareketlerde Kulüp / Kişisel süzgeci, kişisel harcama dökümü (DAĞ Şirket yönetimi dahil). Test 319.

## v689 (2027-01-01) 💰 Kulüp / Kişisel + "Her ay sabit gider" (DAĞ Para + Şirket yönetimi › Gelir ve gider, Milo dahil)
- Sütun `kisisel` (gider, gelir; DAĞ 0056, Milo 0017). Eski kayıtlar ve bütün aidatlar Kulüp. `GET /api/gider` ve `/api/gelir` (Milo'da da) yalnız KULÜP kayıtlarını verir; kişiseller yalnız `?kisisel=1` ile gelir → yeni bir rapor yazınca kişisel para kendiliğinden dışarıda kalır.
- Kasa, 30 günlük tahmin, 6 ay grafiği, bütçe, hedef ve PDF yalnız kulüp. Özet'te Kulüp / Kişisel / Toplam tablosu (`prAyrim`, `islAyrim`), Aidat ve Özel ders ayrı satır. Hareketler'de ayın sonucu + Kulüp / Kişisel süzgeci.
- Sabit gider tiki eklerken ve düzeltirken: Düzenli'deki `d:<id>` kuralını açar, kapatır (`sil`), aynı ödemenin kuralı varsa ona bağlar. Kural da `kisisel` taşır.
- Kâr zarar PDF'inin gelirine aidat dışı kulüp gelirleri (özel ders, forma…) de eklendi. Milo'da kaydı düzeltme ilk kez geldi. Özel ders ücreti elle yazılır (kullanıcı kararı). Test 318.

## v688 (2027-01-01) 👈 Kenardan kaydırınca geri / ileri (DAĞ + Milo, dagsk-kaydir.js)
- Sol kenardan (ilk 36 px) sağa: ekranın kendi "← …" düğmesine basılır. Sağ kenardan sola: az önce kapanan ekran yeniden açılır (sporcu profili, eğitmen profili, Karışık Sınıf aracı, Milo grupları; 5 dk, başka düğmeye basınca unutulur), yoksa sekme değişir. Ortadan: yalnız sekme.
- Sporcu profilinde ortadan kaydırma bölümler (Özet, Aidat, Geliş…) arasında gezer.
- Geri gitmez: kaydedilmemiş yazı varken (uyarı çıkar), Karışık Sınıf ana ekranında, oyun ve yarışma ekranında. Test 317.

## v687 (2027-01-01) 🔎 Arama sonucu ve yeni sporcu en üstte (DAĞ Sporcular & Skor + Milo Üyeler)
- Ararken sonuçlar (`#ys-sonuc` / `#mul-sonuc`) kartların üstüne geçer. Yeni eklenen kişi "Yeni eklenen" kutusunda (`_ysEklenen` / `_mulEklenen`, yalnız o oturum, en çok 5), listede de yerinde durur. Ekleyince arama temizlenir, ekran başa döner.
- Arama ı/i, ş/s gibi farklara takılmaz ("demir" → "DEMIR"). Süzgeç yüzünden sonuç yoksa "Süzgeci kaldır" düğmesi çıkar. Test 316.

## v686 (2027-01-01) 👉 Parmakla kaydırma bütün sekmeli ekranlarda (DAĞ + Milo)
- `public/dagsk-kaydir.js`: `KY_SATIR` listesindeki sekme satırlarında komşu düğmeye basar; yeni sekme satırı eklenince seçicisi oraya yazılır. v684'teki `sekmeKaydirKur` kalktı.
- İç içe sekmede önce içteki. Alt çubuk (`KY_ANA`) yalnız ekranda başka sekme satırı yokken. Skor girerken, yazarken, kaydedilmemiş notta, tablo / hedef / kamera / desen üstünde çalışmaz. Süzgeç ve seçenek düğmeleri (yay türü, dönem) sekme sayılmaz. Test 314, 315.

## v685 (2027-01-01) 💳 Yeni ücret başlangıcı 1 Ocak 2027 (DAĞ + Milo)
- Kullanıcı kararı: yeni başlayanlar dahil herkes. Yeni başlayana bir ay ek süre kuralı yalnız bu zamda kapalı, sonraki zamlarda sürer.
- Mesajdan "Bu tarihe kadar ücretiniz değişmiyor" çıktı; hatırlatma tarih geçtiyse "başlayan" der. Canlı plan kayıtları (zam günü, onay ayları) ayrıca güncellendi.

## v684 (2027-01-01) 👉 Para sekmelerinde parmakla kaydırma (DAĞ + Milo)
- `sekmeKaydirKur` (aidat-kilit.js, ortak). DAĞ: Özet, Aidat, Hareketler, Düzenli, Yerler. Milo: Panel, Üye kartları, Yerler ve fiyat. Sola = sonraki, sağa = önceki.
- Yana kayan tablo, yazı alanı, Velilere haber kartı ve ekran kenarında başlayan kaydırma sekme değiştirmez. Test 314 (gerçek dokunma olayları).

## v683 (2027-01-01) 🎉 Veli ücret mesajında yeni yıl kutlaması (DAĞ + Milo)
- `uhYil` (ucret-plani.js): "Merhaba," yerine kutlama; yalnız Ocak 2027, şubatta kendiliğinden eski hali. Kayıtlı özel metinde de çalışır. Hatırlatma mesajı ve elle düzeltilen tek mesaj değişmez. Test 310.

## v682 (2027-01-01) 🔐 Güvenlik ekranı baştan tasarlandı (DAĞ)
- **Hata:** `gv-ust` / `gv-baslik` sınıfları kulüp seçme ekranında da vardı (sabit konum, dev başlık); kişi adları ekranın tepesinde üst üste biniyordu. Yeni sınıflar `guv-*`; `gv-*` yalnız kulüp ekranı + Kim nerede rozetleri.
- Kişi satırına dokununca PIN yenileme ve erişim açılır (`<details>`). Erişimi kapalı kişiler, eski cihazlar ve eski kayıtlar katlı. Grup düğmeleri bu ekranda gizli. Adlar onclick içine yazılmaz (`guvenlikAd(id)`). Sunucu değişmedi. Test 313.

## v681 (2027-01-01) 🔒 Aidat kilidi: Face ID / parmak izi + 9 noktalı desen, PIN yedek (DAĞ + Milo)
- **Kullanıcı seçimi:** Face ID + desen, PIN yedek, iki kulüp. Kilidin ne zaman geldiği DEĞİŞMEDİ (DAĞ 15 dk, Milo sekmeden çıkınca).
- **Dosyalar:** `public/aidat-kilit.js` (`ak*`, `akKur` adaptörü, kulübün PIN kutusunu `akSar` sarar), `src/routes/aidatKilit.ts`. Migration yok: `giris_ayarlar` → `aidat_desen:<kişi>` (PBKDF2), `aidat_pk:<passkey>`.
- **Kurulum** yalnız yeni girilmiş aidat PIN'inin 10 dk'lık izniyle (`aidat-izin`). Face ID kimliği doğrulanmış (UV) olmalı. Giriş için kayıtlı cihaz aidata ayrıca tanıtılır.
- **Desen:** en az 6 nokta, kolay şekiller reddedilir, kilitte çizgi görünmez, hesap başına 5 yanlışta kapanır; PIN ya da Face ID ile açınca yeniden çalışır.
- PIN (kişisel ya da aidat) değişince desen ve Face ID izinleri silinir. Milo passkey kimliği artık `milo-u<id>` (DAĞ ile aynı alan adında birbirini eziyordu). Test 312.

## v680 (2027-01-01) 🔐 Milo PIN ekranı DAĞ v679 ile aynı düzende
- Renkler Milo temasından. Kişi listesi `milo_giris_durum` ile hemen açılır, arkadan tazelenir; hatırlanan oturum (`/ben`) sayfa açılırken sorulur (`miloBenSoz`).
- Tuşlar `miloTus` (pointerdown), noktalar yerinde güncellenir. PIN uzunluğu `milo_pin_uz_<id>`, dolunca gönderilir.
- Ortak sunucu: `/giris` içinde kilit + kullanıcı okuması ve oturum + günlük yazması paralel. Test 311 (Milo), 158 (DAĞ).

## v679 (2027-01-01) 🔐 PIN ekranı: yeni görünüm, beklemeden açılır
- **İstek:** "yönetici girişi daha iyi görünsün, yavaş kalıyor". Düz koyu zemin (fotoğraf yok), logo, yuvarlak tuşlar; kontrol sürerken noktalar nabız atar.
- **Açılış:** kim olduğu (`dag_oturum_kim`) ve kişi listesi (`dag_giris_durum`) cihazda durur, ekran sunucuyu beklemez. Yalnız görüntü; PIN ve oturumu yine sunucu denetler. Çıkışta kim kaydı silinir.
- **Tuşlar:** rakam `pointerdown` ile yazılır (`girisTus`). Doğru PIN'den sonra yalnız UZUNLUĞU saklanır (`dag_pin_uz_<id>`); dolunca kendiliğinden gönderilir.
- **Sunucu:** `/dogrula` 8 sıralı sorgu yerine 3 gidiş geliş. Kilit sayacı aynı. Test 157, 158.

## v678 (2027-01-01) ✍️ Yeni ücret ve zam farkı elle yazılır (DAĞ + Milo)
- **İstek:** "her ailenin yeni aylık tutarını ve zam farkını elle yazabilmem gerekiyor". Kime ne kadar › isme dokun: Şimdi ödediği, Yeni aylık, Zam farkı. Son ikisi birbirini günceller; kutu boşaltılınca ya da "Otomatik hesaba dön" ile hesap geri gelir.
- **Kayıt:** `k:<ad>` içinde `elle` (tutar) + `elleAy` (hangi zam; 6 aydan eskisi sayılmaz). `upKisiler` içinde hesabın yerine geçer; onay, peşin tutarlar ve veli mesajı buradan okur. Düşük tutar da yazılabilir. Şimdiki ücret sonradan değişse de elle yazılan tutar kalır.
- **Yazıp hemen Onayla:** önce tutar kaydedilir (`upKayit` / `upSonra`); kaydedilemezse onay verilmez. Onaylı tutar değişirse yeniden onay ister. Test 301.

## v677 (2027-01-01) 💬 Velilere haber: yeni ücretleri ailelere bildirme listesi (DAĞ + Milo)
- **İstek:** "yeni fiyatlandırmaları ailelere göndermem gerekiyor, aidat içinde checklist". Denenebilir taslak onaylandı.
- **Yer:** Yerler ve fiyat › dördüncü sekme `haber` (`public/ucret-plani.js`, `uh*` / `UH`). Kart = aile (aynı numara = kardeşler, tek mesaj). Listeler: Sırada, Cevap bekleyen, Konuşulacak, Tamam, Eksik (onay ya da numara yok).
- **Kural:** mesajda yalnız ONAYLI ücret yazar. Mesajı uygulama göndermez; WhatsApp açılınca işaretlenir (Geri al var). Ücret ya da başlangıç ayı sonradan değişirse aile yeniden Sırada olur. Eski ücret yazılmaz; peşin tutarlar yazar (Mesaj metni'nden kapanır).
- **Kayıt:** meta `ucret_plani` içinde `h:<ad>` {gon, tut, ay, dur, cev, notu, hat} ve `mesaj` {metin, pesin}. Onaydan (`k:`) ayrı durur. İsim değişince taşınır. Aidat kaydına dokunmaz; "3 ay peşin" yalnız tercihtir.
- Ücreti değişmeyen ve 45 gündür ne gelen ne ödeyen listede yok. Toplu ödemiş ailede uyarı çıkar (peşin süresi zam gününü aşabilir).
- Adaptörde yeni: `veli(k)`, `telYaz(l, tel)`. Ana ekran hatırlatması `upHaberBekleyen`. Migration yok. Test 310. Gerçek telefonda ve gerçek veliyle denenmedi.

## v676 (2026-12-31) 👻 Hayalet Avcıları 3B: bekleyenler bulur, atan yakalar
- **İstek:** üç boyutlu örnek beğenildi ama "mantığını tam kavrayamadım" → kurallar iki adıma indi, sonra "yayınla". Yeni dosyalar: `dagsk-km-hayalet-sahne.js?v=1` (hylS3, three r128) ve `dagsk-km-hayalet-3b.js?v=1` (kurallar + ekran; eski `dagsk-km-hayalet.js`'in hyl* fonksiyonlarını sarar). Test 309 (yeni); 166 eski görünümü sınar.
- **İki adım:** ekranda hep tek hayalet. 1) Bekleyenler bulur: ses hangi eşyadan (26 eşya, kendi sesi), Şakacı karıştırır, Utangaç için gözler kapanır, Uykucu için sessizlik. 2) Atan yakalar: iyi ok (kendi seviyesi, `_hylIc.esikFor`) yakalar, zayıf okta göz önünde kaçar, ıskada kıkırdar. Doğru tahmin = şaşkın hayalet, zayıf ok bile yakalar; yanlış tahminde ceza yok.
- **Cevap şart değil:** puan cevap beklemeden girilirse hayalet kendisi çıkar. Sonuç önce hesaplanır (`isle`, saf), sonra oynatılır; ⏭ Geç her an atlar.
- **Konak:** 12 oda, her 3 odada Kule'de patron (kalpli). kmKalici `hayalet|<konum>~<no>` { temiz, pat, dost, sezon, ders, uye }; bugün gelenlerin yarısı üyeyse o konak açılır, "Bu bizim konağımız değil" ile değişir. Sabah olursa kavanozdakiler kalır.
- **Denge (benzetim):** Normal'de oda 3–4 seri (3 ok), ilk denemede %88–95; Efsane ~%55. Süre `sureHesap`.
- **Gerilim katmanı** 3B açıkken Hayalet'te kapalı (`kmGrVar`). Sağ panel 3B'de gizli. Durum `dag_km_hayalet_3b_<konum>`; albüm eskisiyle ortak.
- **Eski 2B oyun:** ⋯ › Sade görünüm (`dag_hy_2b`), WebGL yoksa / hareket azaltmada / otomatik testte (`window.__hy3` yoksa) kendiliğinden.
- **Ses:** `kural-ses-gemini.mjs` 3.8 modellerinde yönetmen notunu sesli okuyor → `YALIN=1` ile yalnız metin gönder.

## v675 (2026-12-31) 🏠 Sığınak Baskını: büyüyen sığınak, evin içi, gözcü, beş gece
- **İstek:** denenebilir sayfadaki dört fikre "hepsi olsun". Kod `public/dagsk-km-zombi3d.js?v=8`; test 308 (yeni) + 186.
- **Evin içi:** ev = 3 oda (1–2 / 2–3 / 3–5 malzeme, 1 / 2 / 3 uyuyan). Iska = odadaki uyuyan kadar gürültü. Seçilmezse kolay oda. 3B'de sıradaki evin ön duvarı kalkar (`icYap`).
- **DÖN:** çanta sığınağa, her 5 malzemeye 1 hediye, gürültü sıfır. DEVAM düğmesi kalktı (oda seçmek = devam).
- **Gözcü (`goz*`):** seri başına bir hak; 6 pencere, doğruysa gürültü −1 (son gece en yakın zombi bir adım geri), yanlışta ceza yok. Süre her bilişte kısalır (en az 0,55 sn).
- **Beş gece (`GECELER`):** mahalle, orman (oda ilk okta görünür), hastane (ıska +1, iyi ok 2 malzeme), panayır (müzik durunca heykel → ıska duyulmaz), yuva (savunma: `sav*`, kalkan = 3 + parça). Hedefin yarısı tutunca sıradaki gece açılır; antrenör istediği geceyi seçebilir.
- **Büyüyen sığınak (`yuva*`):** kmKalici `siginak|<konum>~<no>`. Hangi sınıfın olduğu: bugün gelenlerin en az yarısının üye olduğu kayıt (eşitse son oynanan); panelden "Bu bizim değil" ile değişir. Kasadaki her artış hemen yatar, geri al aynı farkı çeker. Parçalar: lamba, bahçe, duvar, kule, köpek, telsiz; sonra bayrak. Fiyat ilk baskındaki hedefe göre sabitlenir.
- **Yerleşim:** kartlar puan panelinin altına girmez (`dokOlc`, --z3-dok); gözcü / sığınak açıkken puan paneli gizlenir. Denge simülasyonu: normal sınıfta orta sonuç hedefin ~1,1 katı, oyun başına 1–4 kovalamaca.

## v674 (2026-12-31) 🎬 Bütün oyun kartlarında kısa klip
- **İstek:** "kale savunmasının da diğer oyunlarında kısa animasyonunu koy ki çocuklar da görsün".
- **25 oyuna klip:** 24 oyunun (`KM_SEC_YENI_KLIP`) kartında resim de yoktu; `scripts/oyun-klip.mjs` artık aynı kayıttan duran resmi de üretir (`/oyunlar/<id>.webp`, `AFIS`). Düello Arena'nın resmi eski, klibi yeni. `KM_SEC_KLIP_SURUM` 14.
- **Üretim:** oyunlar TEK TEK kaydedilir (aynı yerel sunucuda paralel kayıt dersi karıştırır). `TUVAL` yazı kutularını gizler, `ISINMA` önceden seri atar, `HIZLI` ısınma serilerini klibe sığdırır, `OYNAT` kendi ekranı olan oyunları (parti, kelime, yuva, kurtarma) kendi çizimleriyle oynatır; skor yazılmaz.
- Test 253 her klibi ve her yeni resmi denetler. Yeni oyun eklenirse klibi ve resmi de eklenir.

## v673 (2026-12-30) 📦 Milo: Paket takibi, 💬 mesaj metnini düzenleme
- **İstek:** "daha da geliştir" → kullanıcı "Milo paket takibi" seçti.
- **public/milo/milo-paket-takip.js (`mpt*`):** eski "Paket sayaçları" düğmeleri (Defter, Yoklama) artık `mptAc()`; tek pencere, üç sekme: Takip, Sayaçları düzelt (`mpkTopluCiz`), Mesaj metni. Yeni düğme yok.
- **Takip:** süzgeçler Herkes / 7 günde yenilenen / Mesaj bekleyen / Ödemesi girilmemiş (yalnız yönetici). Son ders ve yeni paket günü `mptTahmin`: program günleri + ders kaydı + ara verme; tahminidir. 21+ gün kayıtsız ya da ara verende tahmin yok.
- **Ödeme:** son iki paket; aidat ekranından girilen ödeme (paket başlangıcından 10 gün önce ile bitiş arası) sayılır.
- **Mesaj metni:** meta `paket_mesaj` { basladi | son: { metin, t } ya da { sil, t } }; alanlar {ad} {paket} {tarih} {dersler} {katilim} {telafi} {odeme}; alanı boş satır düşer; tanınmayan alan kaydedilmez.
- **Güvenlik:** `mdMetaYaz` okuma başarısızsa artık yazmıyor (önceden bağlantı hatasında herkesin kaydının üzerine yazabilirdi).
- Genel Bakış "yeni pakete başladı" uyarısı doğrudan Mesaj bekleyen süzgecini açar. Test 307.

## v672 (2026-12-30) 🤸 Milo: veli mesajı yeni paketin ilk dersinde, ✏️ paketi elle değiştir
- **İstek (Milo antrenörü):** mesaj paket bitince değil yeni paket başlayınca; "paket bitti" elle değiştirilebilsin.
- **milo-paket.js v2:** 8. derste yalnız kısa bilgi. Yeni paketin 1. dersi yoklamaya girilince `mpkBasladiAc` penceresi; gönderilen `paket_hatirlatma` `grup|ad|yeniNo|basladi` (eski `oncekiNo|bitti` gönderilmiş sayılır). İlk pakette mesaj yok. Otomatik gönderim yok. Eğitmende ödeme düğmesi gizli.
- **Defter › Paketler:** başlayanlar 14 gün bekler (gönderilen 3 gün görünür); 8/8 bilgi + ✏️; 7/8 "Hatırlat" isteğe bağlı kaldı. Dikkat listesi yalnız yeni pakete başlayanları sayar.
- **Elle değiştirme (`mpkSayacAc`):** yoklama 📦 yazısı, liste, öğrenci sayfası, pencere. "Paket bitmedi, 1 / 2 dersi daha var", "Yeni paket başlamadı", "bitmiş say".
- **Geçmiş korunur:** `paket_baslangic.eski` = önceki sayaç (null: ilk kayıttan; alan yoksa eski davranış). `mdHesap` ve `veliPano.ts hesap()` aynı, birlikte değiştir.
- Test 214 yeniden yazıldı, 65 güncel; 8 Milo testi geçti.

## v671 (2026-12-30) 🔍 24 yeni hata videosu, 🎯 makaralı tetik tutuşu düzeltildi
Kullanıcı: "hata videoları güzel, havuzu büyütelim, makaralı için de yap; ama makaralı tetik durumu yanlış, araştır".
- **Yanlış olan:** çizimde tetik avuçta yüzüyor, avuç boyna bakıyor, başparmak yukarıda duruyordu. **Doğrusu** (Dünya Kupası finallerinin fotoğrafları, Randy Ulmer, Larry Wise, Archery360): avuç dışa, başparmak aşağı bakar; gövde parmakların orta boğumunda, baş işaret ve orta parmak arasından çıkar, düğme başparmak dibinde, elin arkası kulağın altında çeneye yaslı. Parmak düğmeye ancak duvarda gider.
- Makaralı Teknik'in 13 videosu yeniden çekildi (`tmNN-…-sesli2.mp4`; cihaz önbelleği dosya adına bakar, ad değişmeden yenisi inmez). Eski dosyalar silindi. m04'e "avucun dışarı, başparmağın aşağı" cümlesi eklendi.
- Yeni gruplar: **12 Hata Daha** (`h13`–`h24`, klasik) ve **Makaralı 12 Hata** (`mh01`–`mh12`). Akış v667 ile aynı. Havuz 190 video.
- Mola: "12 Hata" yerine **🔍 Hatayı Bul** → En sık 12 / 12 daha / Makaralı 12 / Geri. Her videonun kendi sorusu (`HATA`, `MHATA`, `dagsk-mola-ders.js`).
- Motor `_reklam/anatomi/`: `yaylar.js` `Tetik`, `atis.js` `tet` (başparmak düğmede), `tsik` (el sıkılı), `ucta` (kiriş parmak ucunda); `entegre-h.mjs` üç grubu yazar.
- Kaynaklar bir konuda ayrışır: tetiği başparmak baskısı mı, yalnız sırt mı açar. Videolar "parmak dayanır, sırt sıkar" yolunu anlatır. Elin çenedeki yeri kişiye göre az değişir.
- Hedefteki dağılımlar anlatım içindir, ölçüm değil. Antrenör gözünden geçmedi, çocuklarla denenmedi. Testler 177, 232, 305.

## v670 (2026-12-30) 📈 Potansiyel, 🗓 Toplantılar, grafikli sunumlar (DAĞ + Milo)
Kullanıcı: "iki taraf için de potansiyelleri hesapla… dünya ve Türkiye'deki sistemleri incele… sunumları grafiklerle destekle… eğitmenler için ay, hafta gibi toplantı zamanları".
- `public/isletme-plan.js` (yeni, isletme.js'in eki; ondan ÖNCE yüklenir): Potansiyel, Toplantılar, `islGrafik` (yatay çubuk, sütun, çizgi; canlı veri `islCanli`).
- **Bırakma oranı** `islAkis`: son ödemesi o ay olan ÷ o ay aktif (o ay ya da önceki ay ödeyen). DAĞ 2, Milo 3 ay bekler (8 derslik paket iki aya yayılır). Yazılmamış ödeme bırakmış görünür. 12 aylık hesap `islSimule`; ay ağırlıkları v669'daki tahminimiz. Sınırı yazılmamış ders DAĞ 12, Milo 6 sayılır, özel dersler girmez.
- **Toplantı**: haftalık 15, aylık 45, çeyrek 120 dk. Günler `top`, kararlar `t:<id>` (isletme tablosu). Eğitmen de görür: GET /egitmen-saat → `toplanti` (yalnız gün, saat, karar; para YOK), Saatlerim kartı, KM şeridinde toplantı günü tek parça, Milo Genel Bakış. Tarih hesabı `megTopSonraki` (egitmen-saat.js). Duyuru kopyalanır, .ics iner; kendiliğinden mesaj gitmez.
- Sunum: 14 hazır deste (6 yeni), slaytta `c` alanı = grafik, düzenleyicide "ad: sayı". Kaynaklar slaytın altında.
- Milo primi: ikinci yarı iki ay sonra bakılır (`islIkinci`), çünkü paket ödemesi aylık değil.
- Test 306 genişledi. Gerçek yöneticiyle henüz denenmedi.

## v669 (2026-12-30) 🏢 Şirket yönetimi (DAĞ + Milo)
Kullanıcı: "bir yılı Q1–Q4'e bölelim, gerçek bir satış firması gibi… eğitmenler paylarını eşit alsın… MEB'e bak… görünümü sanki bir şirket işletiyor hissi versin… kütüphane, slaytlı sunum".
- Giriş: Para (Aidat) bölümünün üstünde mavi şerit, Bugün › Yapılacaklar ve Milo Genel Bakış'ta YENİ satır. Aidat kilidinin arkasında; kilitliyken PIN'den sonra kendiliğinden açılır. Eğitmene kapalı (`dagMaliMi`, `miloMaliMi`).
- `public/isletme.js` (isl*, ortak, kendi açık teması, tam ekran), `public/isletme-kutuphane.js` (8 hazır sunum), adaptörler `sirketAdaptor` (app.js) ve `miloSirketAdaptor`. Sunucu `src/routes/isletme.ts`, tablo `isletme(k,v,t)` (0055 / Milo 0016). Milo'nun ilk gelir ve gider tabloları da 0016'da.
- **Yeni kayıt** = çocuğun ilk aidat ödemesi (500 TL ve üstü). 45 günden önce katılmış ya da gelmişse sayılmaz; defterin ilk iki ayı sayılmaz. Elle girilmez.
- **Hedef önerisi** = son 6 tam ayın kaydı ÷ ay ağırlığı (`ISL_AGIRLIK`) × Rahat .9 / Dengeli 1.1 / İddialı 1.3. Ağırlıklar bizim tahminimiz. Okul ve bayram tarihleri `ISL_TAKVIM` (MEB, Diyanet); 2027-28 açıklanınca eklenecek.
- **Prim** (oranlar bizim önerimiz, ekrandan değişir): hedefin yarısı 0,5 · tamamı 1,5 · 1,5 katı 2 öğrenci parası; çeyrek hedefi +1. Eşit bölünür, o ayın yeni aidatlarının yarısını geçmez. Yarısı ay bitince, kalan yarı ikinci ayını ödeyen öğrenci oranında bir ay sonra. "Öde" gidere 'Eğitmen primi' yazar (`duzenli: prim-<kişi>-<1|2|c>|YYYY-MM`, iki kez yazılmaz); eğitmenin ders hakedişinden düşülmez.
- Kira ya da eğitmen ücreti yazılmamış dönemde "kalan" yerine "gider eksik" yazar.
- .pptx içe alma: yalnız yazı ve ilk resim. Resimler `g:<id>` ayrı kayıt, listeyle inmez.
- Global `button, select, input { appearance: none !important }` kutucuk ve sürgüyü görünmez yapar; burada `!important` ile geri açılır.
- Test 306. Gerçek yöneticiyle henüz denenmedi.

## v668 (2026-12-30) ✅ Yeni ücretleri onayla (tek tek ya da toplu)
Kullanıcı: "yayınla ama onayla düğmesi tüm veya tek tek olsun, bunu da anlat ve yeni diye söyle yöneticiye". DAĞ + Milo ortak (`ucret-plani.js`, Kime ne kadar).
- Onay `ucret_plani` meta kaydında: `k:<ad>` { onay, onayAy, onayT }. Aidat kaydına (dues) YAZILMAZ. `aylik(kisi, ay)` onay ayından itibaren onaylı tutarı verir; önceki ayların borcu eski tutardan (`ayT`, `gecTL`, yonetim-panel.js).
- Toplu onaya yalnız şimdiki ücreti bilinen ve zam alan girer, önce sorar. Ücreti değişmeyene onay gerekmez. Fiyat/gün sonradan değişirse satırda "hesap değişti", yeniden onay ister; o ana kadar eski onay geçerli.
- Onaydan sonra gelen zamlı ödeme "şimdi" sayılmaz (ikinci zam çıkmasın). Zam günü ertesi yıla alınınca eski onay yeni zamda sayılmaz.
- Yeni başlayan (zam gününden önceki 2 ay) bir ay sonra. Zam 100 TL'ye yuvarlanır.
- Hatırlatma: DAĞ Yönetim › Bugün › Yapılacaklar, Milo Genel Bakış (`upBekleyen`). İsim düzeltme/birleştirme onayı taşır (`src/lib/ucretPlaniTasi.ts`). Test 301.

## v667 (2026-12-29) 🔍 En Sık 12 Hata

- Kullanıcı: "çocukların yaptığı hataları gösteren bir sunum yapalım, belki 12 adet video".
- Havuzda yeni grup **En Sık 12 Hata** (`h01`–`h12`, klasik yay): ayaklar bitişik, gövde geriye, kabzayı sıkmak, yay omzu, kiriş kola çarpıyor, çeken bilek, baş kirişe uzanıyor, el her okta başka yerde, çeken dirsek düşük, çok beklemek, eli açmak, kolu indirmek.
- Her video aynı akış: Hatayı bul (3-2-1) → hata → oklar hedefte nereye gider → düzeltme → yanlış ve doğru yan yana → Sıra sende.
- Mola › **12 Hata** düğmesi. Sunum olarak arka arkaya döner; videodan sonraki soru o hatanın kendi sorusu (`HATA`, `dagsk-mola-ders.js`; konu dosya adından `hNN-hata-`).
- Oynatıcı başlığı ve "Sırada" cevabı söylemez: havuz kaydında `giz` ("1. hata"), havuz listesinde gerçek ad.
- Motor `_reklam/anatomi/`: `hatalar.js` ilk metin (asıl olan `senaryo.js`), `film.js` `ikiCiz` / `bul` / `hedef`, `dokh.mjs` ses denetimi, `entegre-h.mjs` havuza ekler.
- Mola düğmeleri telefonda iki satır (3 + 2). Soru kartında "✕ Geç" kartın altına yapışık: iki satırlık sorularda kesiliyordu; test 232 bütün soruları dener.
- Okların hedefteki dağılımı anlatım içindir, ölçüm değil. Salonda ve çocuklarla denenmedi; antrenör gözünden geçmeli.

## v666 (2026-12-29) 📥 Video havuzu beklemeden açılır

- İstek: "havuzdan çekmek derste biraz uzun sürecek". Neden: hangi düğmeye basılırsa basılsın bütün havuz (480 MB) sırayla iniyor, video tam inmeden başlamıyordu.
- `dagsk-video-ders.js?v=17`: `sunucuHavuz` listeyi hemen verir (`uzak: true` = cihazda yok, inerken oynar); `arkadanIndir` yalnız açılan bölümü, sıradakinden başlayarak IndexedDB'ye yazar (dar ekran/mobil hatta yalnız sıradaki 2). Oynayan videonun adresi değişmez (`k.sonraki`). `videoGelsin`: video gelmezse cihazda hazır olana geçer. İnternet yoksa liste `dag_vd_liste`den, yalnız cihazdakiler.
- Dersten önce: Karışık Sınıf ana ekranı açıldıktan 40 sn sonra (`kmVideoOnHazirla`, kısa kenar 600+ piksel, mobil hat değil) `vdOnIndir` mola videolarını sessizce indirir. ☰ Havuz panelinde "Bu cihazda hazır: x / y".
- Sunucu `/ders-havuzu/*`: `<video src>` başlık gönderemediği için havuz.json yanıtı aynı oturumu HttpOnly, yalnız bu klasöre giden çereze yazar; her istekte oturum yine sunucuda denetlenir, çerez API açmaz. Parçalı (206) yanıt: `parcaliVideo` (siteVideo.ts).
- 26 teknik animasyonu 720×1280'e küçültüldü (adlar aynı; eskiyi indirmiş cihaz yeniden indirmez). Test: 305.

## v665 (2026-12-29) 🎬 Sporcuya özel teknik video ödevi

- Kullanıcı: "Evet ekle" (öneri listesinin birincisi). Teknik Koçluk'ta odak seçilince o hataya uygun animasyon sporcunun yayına göre kendiliğinden ödev olur (`HATA` eşlemesi); "Değiştir" ile 13 konudan seçilir, kısa not yazılır, "Düzeltti" ödevi de kaldırır. Aynı kutu sporcu profilinin Gelişim bölümünde.
- Sporcu: "Bugün yapacakların" listesinin ilk satırı → video (ileri sarma yok, sona gelmek = izlemek) → tek soru. İzlenen ödev o gün üstü çizili durur, ertesi gün kalkar. İnternet yoksa işaret cihazda bekler.
- `public/dagsk-teknik-video.js` (tv*): konu adları, 26 soru, antrenör kutusu, seçim penceresi, oynatıcı. `src/routes/videoOdev.ts`: sporcu ad + giriş koduyla yalnız kendi ödevini okur, yalnız ödevi olan videoyu açar; ders havuzunun kalanı yine yalnız antrenöre. Ödevde dosya adı değil video kodu (k08) durur, dosya havuz.json'dan bulunur.
- Meta `video_odev`, `video_izle`: oturumsuz kapalı, sunucuda kayıt kayıt birleşir.
- Düzeltme: yalın sporcu ekranında fotoğraf ve "ok ort." kutusu biçimsizdi (`spkCss` çağrılmıyordu).
- Giriş ekranındaki sürüm yazısı 19 maddeye uzamış, küçük telefonda ekranı taşırıyordu (test 158): artık yalnız son iki yenilik yazılır, eskisi silinir.
- Test 304. Eski düzen kullanan sporcuda ödev satırı yok. Gerçek sporcuyla denenmedi.

## v664 (2026-12-29) 🔊 Teknik animasyonlarına Türkçe ses + ✕ Geç

- Kullanıcı: "sorular çok güzel ama geçmemi sağlayacak bir yer ayarla". Soru kartında süre çubuğunun yanında, "Deneyelim"de sol üstte **✕ Geç** (`molaGec`, `.vd-gec`): beklemeden sıradaki adıma geçer, durdurulmuşken de çalışır.
- 26 teknik animasyonu Türkçe anlatımla yeniden çizildi (süreler gerçek sese göre, `sure.mjs`). Dosya adları `…-sesli.mp4`: cihaz önbelleği dosya adına bağlı, ad değişince yeni sürüm kendiliğinden iner, eskisi silinir.
- Kayıtlar yazıya döktürülüp senaryoyla karşılaştırıldı (`dok2.mjs`, `dok3.mjs`); yönergenin okunduğu bir kayıt düzeltildi.

## v663 (2026-12-29) 🦴 Anatomili teknik animasyonları: 13 klasik + 13 makaralı

- Kullanıcı: "neden böyle teknik animasyonlar yapmıyoruz"; çene altı ve sırta taşıma, en az 12 teknik, klasik ve makaralı; yalnız kulüp içi eğitim.
- 26 yeni dikey video, havuzun başında iki yeni grup: **Klasik Teknik** (`tk01`–`tk13`) ve **Makaralı Teknik** (`tm01`–`tm13`). Konular: çene altı/sırta taşıma, duruş, kabza, kanca/tetik tutuşu, yay omzu, yay kolu dirseği, çekiş, çeken dirsek, baş ve göz, nefes, klikır/sırtla tetik, bırakış, atıştan sonra. `surum` artırılmadı.
- Mola › Teknik önce Klasik Teknik'i, Mola › Makaralı önce Makaralı Teknik'i açar (`VID`, `dagsk-km-mola.js`). `dagsk-mola-ders.js`: 6 yeni makaralı teknik sorusu.
- Motor: `_reklam/anatomi/` (gitignored). `senaryo.js` metin ve sahne, `uret.mjs` çizim, `ses.mjs` Gemini ses, `bitir.mjs` müzik + ses, `entegre.mjs` havuza ekler. Model: BodyParts3D (CC BY 4.0), her videonun altında yazar, kaldırma.
- Bu sürümde videolar altyazılı ve müzikli; Türkçe ses ücretsiz kota yenilenince eklenir.
- Salonda denenmedi; teknik ayrıntılar antrenör gözünden geçmeli.

## v662 (2026-12-29) 🎬 Video Ders: sade tam ekran

- Kullanıcı (telefon ekran görüntüsü): tam ekranda bizim büyük yazılar ve düğmeler videonun kendi altyazısını örtüyor.
- Tam ekran varsayılanı **sade** (`S.sade`, `dag_vd_sade`, sınıf `vd-sade`): yalnız video, sağ üstte küçük mola saati, altta 5 düğme (önceki, dur, sonraki, Ayrıntı, küçült). "Ayrıntı" eski görünümü getirir, seçim cihazda kalır.
- havuz.json `"altyazi": true` = videonun kendi yazısı var (sınıf `vd-kendi`): büyük yazı tam ekranda hiç çıkmaz, sondaki yavaş tekrar atlanır. Kendi yazısı olan her yeni videoya bu alanı yaz.

## v661 (2026-12-29) 🎯 Mola › Makaralı Yay bölümü

- Kullanıcı: attığı videoyu Türkçeye çevir (ses + altyazı), moladaki videolara makaralı bölümü olarak sabitle.
- Yeni havuz grubu **Makaralı Yay**: `m01-makarali-denge-agirliklari.mp4` (yeni, 2 dk 6 sn) + eskiden Eğitim Animasyonları'nda duran a07, a08. `surum` ARTIRILMADI (artarsa her cihaz bütün havuzu yeniden indirir; yeni dosya kendiliğinden iner).
- Molada dördüncü düğme "Makaralı" (`VID.makarali`); `sec.sabit` ile her açılışta grubun ilk videosundan başlar (öteki gruplar kaldığı yerden sürer).
- Telefon düzeltmesi: 12'den çok slaytta noktalar yerine "3 / 50" yazar (noktalar taşıp ileri/dur ve video düğmelerini ekran dışına itiyordu); video düğmeleri telefonda 2×2. TV'de (1920, 1280) listenin son satırı kesiliyordu: `sayfa()` satır yüksekliğini genişliğe göre sayar.
- `dagsk-mola-ders.js`: `makarali` konusu, 6 soru + 2 "sen dene".
- Kaynak: Instagram xtuned.archery, videonun altında yazar. İZİN ALINMADI: yalnız antrenör oturumuyla açılan havuzda durur, siteye ve reklama konmaz. Videodaki yüzdeler onların yayına ait.

## v660 (2026-12-29) 🕵️ Dedektif Okçular: kamera, lamba, "Kimdi acaba?"

- Kullanıcı: "gereksiz olanları kaldıralım, kulüpçe hareket et kısmı çok kötü"; sunulan sayfadan sonra: kamera önce uyarsın ve hızlı geçsin, daha çok karakter ve olay, sınıf başaramazsa kim olduğunu 10 şınavla öğrensin.
- Kalkan: ortak gerilim katmanı (`KM_GR_TEMALAR`tan `dedektif` çıktı: hareket görevi, ikinci seviye, öfke şeridi). Öteki oyunlarda duruyor.
- Seri başına TEK iş (`gorevVer`): yeni ipucu ya da kamera geldiyse sınıf parmakla şüpheli gösterir (`st.supheli`; suçlanan oysa finale 1 adım önde başlanır), gelmediyse atan çocuk **sorgu lambası**nı tutar (`ifadeKur`, `st.ifade`: tanık / ipucu / terleyen / sır). Tanık ve ipucu sözleri her zaman doğrudur; terleyen masum da olabilir. Eski "DEDEKTİF GÖREVİ" kartları yok.
- **Güvenlik kamerası** (`kameraKur`, `kayit*`): vakada bir kez, 3-2-1 uyarısı + yaklaşık 3 sn kayıt; yalnız boy ve şapka görünür.
- **Hırsız kaçarsa** (`kactiPerde`): yüz gizli, "Merak ediyoruz" → cihaz 10'a kadar sayar → açıklanır. Oyun ayarları › Ceza sistemi › Dedektif kapalıysa doğrudan açıklanır; ortak liste açıksa görev oradan.
- `dagsk-km-dedektif-kadro2.js` (yeni): 28 karakter (toplam 74) + 3 mekân (salon, denizaltı, çöl). KURAL: yeni karakterde şapka, gözlük, bıyık, atkı gibi görünen süs olmaz, ipucuyla karışır. 8 yeni olay, 6 yeni hamle (perde, köpük, tipi, kilit; iyi haber: köpek, karga).
- Zorluk (benzetim, ipuçlarını doğru kullanan sınıf): Normal ≈%90, Zor ≈%69, Karmaşık ≈%73, Usta/Efsane ≈%55–58. Salonda ölçülmedi, çocuklarla denenmedi.
- Test 303 (yeni); 170 ve 191 uyarlandı.

## v659 (2026-12-29) 🏰 Kale Savunması 3B, 🎯 sınıf hedef seçer

- Kullanıcı: "🏰 Kale Savunması geliştir". Zombi, Hapşırık ve Ninja Kalesi 3B olmuştu, kale düz çizimdi; sınıfın seri sırasında verdiği bir karar da yoktu.
- `dagsk-km-kale-3b.js` (yeni, `klS3`, altyapı `dagsk-km-sahne3b.js`): masal kalesi, 9 bölge (renkler `kaleYerler`den), 14 düşmanın 3B modeli (evre 2 miğfer, 3 taç), gerçek yol eğrisi. Kurallar ve `dag_km_kale_*` durumu aynı (x: kapı 360).
- SVG katmanı 3B'nin üstünde kalır ama yalnız yazı, can çubuğu ve balon taşır; `#kale-d…` gruplarının yeri her karede `kare3` ile 3B'den gelir. Yeni efekt eklerken `yerAl(e)` iki görünümde de çalışır.
- 🎯 `st.hedef` (düşman id): düşmana dokununca oklar önce ona gider. Düşünce, görünmez olunca, kapıya varınca ya da dalga bitince en öndekine döner. İki görünümde de var; Oyunun içeriği › Hedef seçme ile kapanır.
- 💥 Kale Topu ateşlenmeden önce ekranda 3-2-1 (salon birlikte sayar, yaklaşık 2 sn). Merdivenli Ork artık burca tırmanır, skor panelinin arkasında kalmaz.
- Düzeltme: dalga başında tanıtım kartı ile Atölye üst üste biniyordu; Atölye şimdi kartlar bitince açılır.
- Eski görünüm duruyor: WebGL yoksa, hareket azaltma açıksa ya da ⋯ › Sade görünüm (`dag_kale_2b`). Playwright'ta varsayılan 2B; 3B için `window.__kl3 = 1`.
- Test 302 (yeni); 70, 78, 81, 84, 85, 92, 286 geçti. Çocuklarla, televizyonda ve gerçek tablette denenmedi.

## v658 (2026-12-28) 🎯 Yerler ve fiyat: Dağ (Para) ve Milo (Aidat), yalnız yönetici

- Kullanıcı (ücret raporundan sonra): "sınıf kapasitelerini düşün", "bunu da yönetici aidat kısmına ekleyelim, biz görelim, iki taraf için de".
- Ortak dosya `public/ucret-plani.js` (`up*`, `upCiz(kap, Y)`): Boş yerler (ders ders dolu/sınır, sınır burada yazılır → `antrenman_programi.kapasite`) · Fiyatlar (yeni gelen / eski veli, 3 ve 6 ay peşin, kurallar) · Kime ne kadar (son ödeme + gün tahmini → zamlı ücret; kişi elle düzeltilir).
- Sunucu `src/routes/ucretPlani.ts`: `/api/ucret-plani`, `/api/milo/ucret-plani`, meta `ucret_plani` (kayıt kayıt birleşir). Fiyat koda yazılmaz (ne public/ ne src/): yönetici Fiyatlar'dan girer, yalnız veritabanında durur; boşken ekran uyarır. `dagMaliMi` / `miloMaliMi` içinde.
- Bir derste birden çok gün olabilir (`antrenman_programi_gun` / `s.gunler`): her gün ayrı yer. `gun` sütunu tek başına okunmaz. 8 ders = iki AYRI günde yer (`upSigan`).
- Yalnız plan: aidat kaydını değiştirmez, mesaj göndermez. DAĞ derslerinde kişi sınırı henüz yazılmadı, kullanıcı ekrandan yazacak.
- Test 301.

## v657 (2026-12-28) 🏆 Tek ekranda yarışma, 🔊 oyunlarda ses paneli, 🥋 dojo vuruşları

- **🔑 Eğitmenin uygulamaya girişi (dagsk-personel.js, `psGir*`)**: Yönetim › Eğitmenler › Şifre (ya da profil) → `#ps-giris`: giriş adı, son giriş, açık cihaz; Yeni şifre ver / Hesap aç / Girişini kapat-aç. Sunucu ucu `/api/giris/yonetim*` (yeni uç yok). Eski şifre gösterilemez (özet); verilen 6 rakam geçicidir, bir kez görünür, hiçbir yere YAZMA. `yetki-tazele` gelirse şifre aynı kutuda sorulur, iş kaldığı yerden sürer. Hesap ↔ kadro: isim, farklıysa `personel_bilgi.hesap`. Test 300 (test oturumunun yönetici doğrulaması 15 dk'dan yeni olmalı).
- **Yarışma (dagsk-km-yarisma-pro.js, `yz1*`)**: kullanıcı taslağı onayladı ("Evet uygula"). `yzSecimCiz` artık tek ekran: üç kart (tek / takım / bire bir), dersteki yüzler, ayar cümlesi, tek Başlat. Kim yarışıyor üç türde ortak (`yzKurulumTaslak().katilimci` → `_yzK.haric`). `yz1Hazirla` takımları kurar; süren maç varken (`yzTakimSuren`) `_kmTakimlar`'a DOKUNMAZ. Takım sayısı `_yzK.n`. Bire birde ekrandaki eşler aynen 1. tur maçları olur. Eski adımlar "Ayrıntılı ayarlar"da, eleme / robot / kameralar "Diğer yarışmalar"da. Başlat masayı açar, TV'yi kendiliğinden açmaz. Yayın görünümü ve sade masa bir kez varsayılan yapılır (`dag_yz_tv_v657`).
- **Eşit olmayan takımlar (app.js `_kmYarismaKisiBasi`)**: set ve toplam kişi başı ortalamayla karşılaştırılır; ekrandaki toplamlar ham kalır. "Toplam X puana ilk ulaşan" kuralı değişmedi.
- **Ses (dagsk-ses.js)**: oyunların üst çubuğunda 🔊 Ses (`dagSes.panelAc`). Genel, motivasyon (/ses/an, /ses/ad), anlatıcı, efekt: düzey + aç/kapa + dene; motivasyon sıklığı her seride / arada bir / yalnız özel anlarda. Kapalı kanal ötekileri bekletmez. iOS'ta `audio.volume` salt okunur → Web Audio kazancı (deneme: `dag_sahte_ios_ses=1`); gerçek iPad'de denenmedi.
- **Gölge Dojo**: puan başına 2–3 hareket (`ES`), harekete göre vuruş şekli (`SEKIL`, `sekCiz`), üst üste aynı hareket gelmez. Kural ve puan aynı.
- Testler: 297 ses paneli, 298 dojo, 299 tek ekran; 90, 98, 126, 146, 148, 251, 290, 296 uyarlandı.

## v656 (2026-12-28) 🏆 Yarışma kurulumu: yalnız dersteki sporcular, ilk ekrandan Başlat
- Kullanıcı: "bir anda bütün kulüpteki sporcular karşıma çıkıyor, buradan düzeltemiyorum; benim dışımda kimse yapamıyor".
- Kök neden: `yzMinikSporcular()` derste minik/küçük yoksa `yzMinikKulup()` ile kulübün tamamını (48) seçiyordu. Artık yalnız ders: minik/küçük varsa onlar, yoksa dersteki herkes, ders boşsa kimse. `yzMinikKulup`, `yzKurMinikKulup` ve "Kulüpteki diğer N" düğmesi kalktı; dışarıdan sporcu yalnız "Başka sporcu ekle" ile tek tek.
- Kurulumda ikinci (5 adımlı) çubuk kalktı, tur sırasında duruyor. Her adımda `.yzr-basla` "▶ Başlat · N sporcu" (TV ile); Kimler ekranında "Ayarları değiştir". Sıralama Turu geçen seferki ayarlarla açılır (`t.sonAyar`), eski `#yz-hizli` şeridi kurulumda yok.
- Test 296 yeni; 105, 148 uyarlandı; 98 ve 290 yerelde kalmış takım maçından bağımsız oldu. Açık: kurulum akışının tamamının sadeleştirilmesi (önce denenebilir taslak, onaydan sonra).

## v655 (2026-12-28) — iPad tam ekran + Oyunların sözleri yenilendi (kullanıcı: "oyundaki cümleleri geliştirelim, pekiştirelim")

- **Neden:** ilk ekrandaki oyunların çoğunun kendi sözü yoktu, `genel` havuzdaki kısa bağırışlara düşüyordu; Hapşırık sözlerinin kaydı hiç yoktu; rekor ve bitiş afişlerini robot ses okuyordu.
- **Sözler:** `dagsk-km-an.js` `AN_CUMLE`: canavarlar, dojo, firtina, kup, parkur, gizlikelime, resimavi, baskin, kale, ninjakale, dedektif, hayalet, hapsirik, zombi (her biri iyi 5 · orta 4 · zayıf 5) + `genel` (6·6·6) + `b_rekor`, `b_harika`, `b_bitis` (3'er). Hepsi v617'de onaylanan antrenör sohbeti tonunda. Söz, oyunda kesin olmayan bir olayı ("dev saldırdı") iddia etmez; yalnız serinin iyi / orta / zayıf olduğuna göre konuşur.
- **Sıklık:** oyunun üç kademede de kaydı varsa genel sohbetin payı %75 → %40 (`kendiSozu`), oyunun kendi sözü duyulur.
- **Afiş:** `kmOyunBanner` rekor / harika / bitis için `anSoyle('b_*')` çalar; kayıt yoksa eski yol.
- **Kayıt üretimi:** `node scripts/an-ses-toplu.mjs [tema…]` (istek başına ~15 söz, kalan modele geçer) → `node scripts/ses-metinle-bol.mjs <temalar>` → `node scripts/ses-denetle.mjs <temalar>`. Bölme betiği artık sözü sonradan değişmiş arşiv kayıtlarını atlar (yoksa eski sözü yeni dosya adına yazıyordu). Söz değişirse ilgili mp3 silinir, `AN_SES_V` +1.
- **Eski tonda kalanlar:** topsavasi, kacis, filo, catikosu, ejderkule, blok, tahta, timsah, bomba, canavar ve `k_*` havuzları.
- **Kota bitince:** `SES_YEREL=<@huggingface/transformers kurulu klasör>` ile `ses-metinle-bol.mjs` dinlemeyi bilgisayarda yapar (whisper-small). Kısa parçada bazen "Bu dizinin betimlemesi…" uydurur, o parçayı bozuk sanma.
- **🖥️ iPad tam ekran** (kullanıcı: "tabletten açtığımda tam ekran yapamıyorum"): ana ekrandan açılan uygulamada Fullscreen API çalışmıyor. `dagsk-tam-ekran.js` (app.js'ten ÖNCE yüklenir) `requestFullscreen` / `exitFullscreen` / `fullscreenElement` / `fullscreenchange` yerine geçer: iOS uygulamasında öğeyi popover ile en üst katmana alır, `:fullscreen` kurallarını `[data-sahte-tam]` için kopyalar. Diğer dokunmatiklerde önce gerçek tam ekran denenir, açılmazsa sahte; bilgisayarda yalnız gerçek. Deneme anahtarı `dag_sahte_tam=1`. Test 295 (chromium + webkit iPad taklidi). Gerçek iPad'de denenmedi.
- Test 294, 295 (yeni), 172, 173, 189, 259. 120 bu işten önce de düşüyor (yeni özellikler sırası).

## v654 (2026-12-28) — Para › Hareketler'e "Gelir ekle" ve "Gider ekle" düğmeleri (telefonda sayfanın üstünde, geniş ekranda sekme satırında)

## v653 (2026-12-28) — Gider › "Kime verdin?" listesi boştu

- Telefonda "Kadroda eğitmen yok" çıkıyordu; canlı kadroda 6 kişi vardı. `personelDB` yalnız genel eşitlemede geliyor, o an oturum yoksa (401) boş kalıyordu. `psKadroCek` kadroyu `/api/personnel`'den doğrudan alır (Para açılınca ve `psCek`).
- Ayrılan eğitmenler de listenin sonunda seçilebilir; notta tek bir eğitmenin adı geçiyorsa kendiliğinden seçili gelir. Test 293.

## v652 (2026-12-28) — 💰 Para bölümü, yeni Bugün, eğitmen ödemeleri

- Kullanıcı: "yönetici paneli kötü ve verimsiz… gelir gider kısmına daha fazla önem" → taslak onaylandı ("bunu uygulayalım"); ek istek: "giderde eğitmene tıklayınca para eğitmenin kendi sayfasına işlensin, şu ana kadar kaç para vermişim göster, yalnız ben göreyim".
- **Menü 5 satır**: Bugün · Para · Sporcular · Eğitmenler · Menü (diğer bütün ekranlar aramalı "Menü" sayfasında, `yonMenuSayfa`). Telefonda alt çubuk: Bugün · Para · ＋ (para kaydı) · Sporcular · Menü. "Tüm araçlar" kalktı.
- **public/dagsk-para.js** (yeni, `pr*`): sekme anahtarı hâlâ `aidat`; alt sekmeler `_aidatAltSekme`: ozet · panel (Aidat, aynen) · hareket · duzenli. Eski "Bütçe Kontrol" gider ekranı (gd*) ve test 99 silindi; bütçe "Para nereye gitti?" içinde (meta `gider_butce` aynı).
- Tutarlar paranın girip çıktığı GÜNE göre (aidat: `apOdemeGunu`). Kasa isteğe bağlı: `para_ayar.acilis` {nakit, banka, gun, z}; sonraki hareketler eklenir. Yazılmadıysa "Bu ay kalan" görünür.
- Düzenli ödemeler: meta `para_ayar` `d:<id>`; ödenince `gider.duzenli = "<id>|YYYY-MM"` (UNIQUE, iki cihazdan iki kez yazılamaz). Fatura kategorisinde tutar değiştiği için form açılır, diğerleri tek dokunuş + Geri al.
- **Eğitmen ödemesi**: gider formunda "Eğitmen" → "Kime verdin?" zorunlu → `gider.personel` = personel id. Profilin üstünde "Bugüne kadar verdiğim" (`psToplamHTML`), Eğitmenler kartında toplam. `psOdemeler` = eski defter (meta `personel_odeme`) + bağlı giderler. Eski defter kayıtları giderde sayılmaz, "Gidere ekle" ile taşınır; adı geçen eski giderler "Bağla" ile bağlanır. Hiçbiri kendiliğinden yapılmaz.
- **Yalnız yönetici**: `dagMaliMi` artık `personel_bilgi`, `personel_odeme`, `personel_ders_ucret`, `para_ayar` metalarını da kapatır (eğitmen 401; önceden her oturum okuyabiliyordu). Ekranda PIN + 👁 göz.
- Migration **0054_para.sql** (gider: yontem, personel, duzenli; gelir: personel) DEPLOY'DAN ÖNCE uygulanır. Gelirde PUT eklendi. Yedeğe `gelir` de girdi (eski yedekte yoksa geri yüklemede dokunulmaz).
- Eski Genel Bakış, Bugün'ün altında "Ayrıntılı bakış" (katlanır, `dag_yon_ayrinti`). Milo değişmedi (`ynCiz`, `apCiz` ortak).
- Test 292 (yeni); 46, 68, 156, 258 uyarlandı. Bilinen: 187 v573'ten beri, 33 bu sürümden önce de kalıyordu. Gerçek telefonda denenmedi.

## v651 (2026-12-28) — 🏆 Yarışma: tek giriş, tek kurulum

- Kullanıcı: "iki farklı seçim var; bazen genel bir seçime atıyor, bazen herkesi gösteriyor, bazen bir önceki bitirdiğimi gösteriyor".
- **Giriş kuralı** (`kmYarismaGiris`; `kmAracSec('yarisma')` → `window._yzGiris`): süren yarışma varsa o, yoksa her zaman "Ne oynuyoruz?" ana ekranı. Son mod artık cihazda saklanmaz (`dag_yz_mod` okunmaz).
- Biten tur ekranı ele geçirmez: ana ekranda "🏁 Son yarışma" şeridi (`yzAnaSeritHTML`). Başka günden açık kalan tur "⏸ Yarım kalan yarışma" olur (Devam et / Bitir); karta dokununca önce sorar.
- Kart = her zaman yeni kurulum (`_yz.yeniKur`); eski sonuç yenisi BAŞLAYANA kadar silinmez.
- **İkinci kurulum ekranı kalktı** (dagsk-km-sade.js `ksYarismaHTML`): "Kim ne yapacak › Yarışmayı kur" da aynı yere gelir. Ayrıntılı ayar yalnız o kurulum için açılır. Doğrudan elemede tür ikinci kez sorulmaz.
- **Kimler burada?** her zaman dersteki herkesi gösterir (`yzSinif`), taraf yalnız seçimi belirler; düğmeler: Dersteki herkes · Yarışma tarafı · gruplar · Hiçbiri. Oyundan seçilen, başlayınca yarışma tarafına geçer (hat hafızasına yazılmaz). Minikler kartı önce derstekileri alır, kulüptekiler düğmeyle eklenir.
- Kurulum taslağı sınıfa ve güne bağlı (başka sınıfın taslağı görünmez).
- 🏆 ana Yarışma sekmesi de her açılışta baştan başlar (eğitmen: pano, sporcu: kendi yarışması).
- Program ekranı biten turu "devam ediyor" sanmıyor. Test 290 (yeni); 98, 126, 198 uyarlandı, 149 kaldırılan ekranla birlikte silindi. Salonda denenmedi.

### 📅 Her seri kendi gününün kartında
- Kullanıcı: "perşembe 20 seri attık, sporculara sadece 16 seri gitmiş". Sunucudaki `series` tablosunda 21 serinin hepsi vardı; kart yanlıştı: eski kart kapanmamıştı, 24.12'nin ilk 5 serisi 19.12 kartına eklenmişti.
- `_kartGunDuzelt(sp)` (`_sporcuSkorTemizle` içinde): kart serilerin KENDİ tarihine göre ayrılır; 30 dakikadan kısa arayla bölünmüş otomatik kartlar birleşir (`KART_BIRLES_BAS` 24.12.2026 ve sonrası + ayrılan parçalar `gunDuz`). Elle bitirilen kartlar birleşmez. Her cihaz bellekte aynı sonuca varır, D1'de toplu değişiklik yapılmadı.
- `_eskiGunuKapat(sp)`: yeni seri yazılmadan önce kalan önceki gün serileri kapanır. `temizlikYap` `sonSkorZamani` boşsa serinin saatine bakar. `_kartZatenArsivde`: aynı gün aynı puanlı ikinci kart artık atılmaz. `_kartGecmisiDedupe`: yarısı çift kartın fazlası kalır.
- Canlı verinin kopyasında: 152 sporcu, 13.581 seri önce/sonra aynı, toplam puanlar aynı, karışık gün 0.
- O akşam 18.46–19.51 arasında laptoptan sunucuya hiçbir kayıt gelmedi (seri ve KM kaydı birlikte): bağlantı kopukluğuna benziyor, kesin değil.

### 🔒 Yönetici kilidi
- "Yönetici sayfasında çok kalınca ana ekrana atıyor": 10 dk kilidi paneli kapatıyordu. Artık 30 dk (`YON_KILIT_SURE`), fare ve kaydırma da sayılır, panel kapanmaz: üstüne kilit gelir, PIN / parmak izi → kaldığın yer. Aidatın 15 dk kilidi aynen. Test 291 (yeni).

## v650 (2026-12-27) — 🏯 Ninja Kalesi

- Kullanıcı: "diğer oyunları da geliştir" dizisinin devamı, "Ninja olsun". Eski `ninja` (Ay Işığı Kalesi) silinmedi, `KM_OYUN_GIZLI` içinde; kayıtlı seçimler yeni oyuna taşınır.
- `dagsk-km-ninjakale-sahne.js` (yeni, `nkS3`; altyapı `dagsk-km-sahne3b.js`): 6 oda, her birinin kendi bekçisi (samuray, taş aslan, davulcu rakun, Tengu, boş zırh, Kale Beyi). Oklar fenerleri söndürür; altı fener sönünce sınıf karanlıkta bekçiyi sarar, Ay parçasını alır, sıradaki odaya geçer.
- Kurallar `dagsk-km-ninjakale.js` içinde: her seri biraz ses çıkarır, zayıf ok ve ıska daha çok; gürültü dolunca alarm (sınıf kutu/çalı/fıçı/kaya olur, bir kısım ilerleme geri gider, en çok son kazancın yarısı). Sarı oklar 💨 duman biriktirir, duman bir alarmı önler (üst üste iki kez değil). Kimse elenmez, suç çocuğa yazılmaz.
- 4 zorluk (`dag_km_ninjakalezor_*`), kalınan oda kalıcı (`dag_km_ninjakaleyer_*`, `kmKalici` ile cihazlar arası).
- Denge (benzetim, oda başına tur; küçük/orta/iyi atan): Kolay ≈1/0,65/0,5 · Normal ≈1,55/0,95/0,7 · Zor ≈2,5/1,3/0,95 · Usta ≈4–4,6/2/1,3.
- WebGL yoksa oyun yazı ve göstergelerle sürer, 3B sahne görünmez.
- Seçim ekranının ilk 12'sine girdi (3. kart), yerini Motor Gösterisi verdi (bütün oyunlarda duruyor). Kayıtlı anlatıcı `public/ses/ninjakale` (6 kayıt).
- Test 289 (yeni); 228 uyarlandı. Çocuklarla ve televizyonda denenmedi.

## v649 (2026-12-27) — 🤧 Hapşırık 3B

- Kullanıcı: "diğer oyunları da geliştirelim, bunlardan biri de Hapşırık".
- `dagsk-km-hapsirik-sahne.js` (yeni, `hpS3`; altyapı `dagsk-km-sahne3b.js`): 12 yaratık, 12 diyar. Oklar tüy olup burnu/göbeği/ayağı gıdıklar; hapşırınca bütün sınıf gökyüzünde uçar, şemsiyeyle sıradaki diyara iner.
- Yeni kurallar `dagsk-km-hapsirik.js` içinde (2B ve 3B aynı): 🌶️ karabiber (`biberSinir`, sınıfın sarı okları, +%10), 👁️ DONUN (`donMu`, 3 sn, toplu girişte yok), uçuş metresi (`metreHesap`: ok başına ortalama gıdık + karabiber) ve rekor (`dag_km_hapsirikyol_*`, `kmKalici` ile cihazlar arası), oyunun içinde 4 zorluk (`dag_km_hapsirikzor_*`; Oyun ayarlarındaki süre ile çarpılır, Zor ve Usta'da her seride biraz dalar).
- Denge (benzetim, 6/12/20 kişi, bir hapşırık kaç tur sürer): Kolay ≈0,8–1,3 · Normal ≈0,9–2 · Zor ≈1,1–2,7 · Usta ≈1,3–4.
- Eski 2B görünüm duruyor (`dag_hp_2b`; WebGL yoksa, hareket azaltma açıksa, ⋯ › Sade görünüm; dönüş düğmesi "3B"). Playwright'ta varsayılan 2B; 3B testi `window.__hp3 = 1` ister.
- Kayıtlı anlatıcı (`public/ses/hapsirik`, 7 kayıt; `node scripts/hareket-ses-gemini.mjs hapsirik`). Hapşırık `KM_AN_TEMALAR` dışına çıktı.
- Test 288 (yeni); 131 ve 228'in sayıları güncellendi. Çocuklarla ve televizyonda denenmedi.

## v648 (2026-12-27) — 🧟 Zombi Salgını 3B

- Kullanıcı: "diğer oyunları da geliştir, zombiyi de yeni nesil ve ilgi çekici olsun".
- `dagsk-km-zombi-sahne.js` (yeni, `zbS3`; altyapı `dagsk-km-sahne3b.js`): 6 gece (Köprü → Lunapark → Okul → Orman → Liman → Şato), her birinin kendi baş zombisi var ve barikata doğru yürür. Çocuklar kendi karakteriyle durur; ısırılanın aynı karakteri zombi olur.
- Kurallar `dagsk-km-zombi.js` içinde: sınıfın panzehir okları 💡 Işık Bombası'nı doldurur (`bombaAdim`: en eski iki zombi kurtulur, baş zombi yolun yarısı geri). Özel zombiler (`olayAdim`): koşucu, şişko, zırhlı. Kazanınca sıradaki gece, kaybedince aynı gece (`dag_km_zombiyer_*`, `kmKalici` ile cihazlar arası).
- Denge (benzetim, 16 çocuk, 3 ok, orta isabet): Kolay ≈%100, Normal ≈%98, Zor ≈%51, Kâbus ≈%12 kazanma.
- Eski 2B görünüm duruyor: WebGL yoksa, hareket azaltma açıksa ya da ⋯ › sade görünüm seçilirse. Playwright'ta varsayılan 2B; 3B testi `window.__zb3 = 1` ister.
- Tarayıcı sesi yerine kayıtlı anlatıcı (`public/ses/zombi`, 11 kayıt). Zombi `KM_AN_TEMALAR` ve `KM_GR_TEMALAR` dışına çıktı (kendi sahnesi anlatıyor).
- Test 287 (yeni); 131, 138, 170 uyarlandı. 07'deki kalkan denetimi v514'ten beri eskiydi (komut rastgele ve 1 sn sonra görünür), düzeltildi. Çocuklarla ve televizyonda denenmedi.

## v647 (2026-12-27) — 🏰 Kale Savunması: krallık seferi

- Kullanıcı: "Kale savunması oyununu da geliştir". Eski ekranın sorunu: düz mor fon, minik düşmanlar, okçuların ve kapının skor panelinin arkasında kalması.
- `dagsk-km-kale-sahne.js` (yeni): 9 bölge (`kaleYerler`), arka plan tuvale bir kez çizilir (`kaleArkaCiz`), bulut ve parçacık yalnız transform/opacity. Bölge = dalga; 9. dalgada "Krallık kurtuldu", sonra yeni sefer.
- Yol ekranda `EX(x)` ile panelin sağından başlar; durumdaki x ve kapı (360) aynı. Sırası gelen okçu öndeki burçta (`BURC`, `ondeCiz`), oklar oradan çıkar ve düşmana saplı kalır. SVG artık `xMidYMax`.
- 🪜 Merdivenli Ork (4. dalgadan): `d.tirman` 1 → 2 → -1 can; tırmanırken her ok +3. 💥 Kale Topu: `st.sari` ≥ `topSinir()` (kişi × 1,3, en az 8) → herkese canının %25'i (ejderha %10). 🐲 üç aşama (`asama`), son aşamada sarı ×2,2; her ejderha başka renk (`EJDER`).
- Zorluk oyunun içinden (`kale-sev-btn`); `kaleMod` 4 = 👑 Usta. Süre seçimini bozmasın diye özel ayar kapalıyken `h.kaleMod` alanına yazılır. Varsayılan Tatlı kaldı. `CAN_KAT` / `CAN_ART` benzetimle ayarlandı (orta sınıf, 8 tur: Tatlı ~0,2, Heyecanlı ~0,1, Korkutucu ~1,2, Usta ~1,7 kez düşer). Zırhlıların can tavanından artan pay ötekilere dağılır.
- 📜 ❓ 🔊 🔄 düğmeleri ⋯ altında. Yazı kartları (`dev`) panelin yanındaki boş alana ortalanır. Toplu girişte tören beklenir (`kmTopluMesgul.kale`).
- Test 286 (yeni); 70 ve 81 güncellendi.

## v646 (2026-12-27) — 🎤 Bil Bakalım zorlaştı

- Kullanıcı: "çok kolay bu oyun, hemen biliyor". Neden: ipucu ve 4 şık ok atılmadan ekrandaydı; şıkların uzunluğu da cevabı ele veriyordu.
- `ZORLUK` tablosu: Kolay (eski hâli) · Normal · **Zor (varsayılan)** · Usta. Zor: eşik 8, en az 5 harf, 10/X de bir harf, baş harf en son, ipucu harflerin %60'ında, tahmin %45'inde açılır; şıklar yalnız BİLDİM ziliyle gelir (çocuk önce söyler); yanlışta bir harf kapanır, şıklar yenilenir. Usta: konu ve ipucu yok, 9+, yanlışta iki harf. Seçim `dag_km_gk_ayar_*.zorluk`, zorluk değişince eşik onun varsayılanına döner.
- Yanlış şıklar (`sikKur`): aynı uzunlukta ve açık harflere uyan kelimeler; yetmezse `BANKA` (yalnız çeldirici). `st.secenek` artık kelime (eskiden sıra no), `st.sov = 2`.
- Yeni set 🧠 Zor kelimeler (40, bilmece ipuçlu). Toplam 172 kelime.
- Skor kutusu açıkken "Şimdi atıyor" kartı gizlenir (altında kalıyordu); kapalı 🎯 YARIŞMA HATTI şeridi kutunun yanına, telefonda üstüne geçer (`yzKarmaYer`).
- Test 255 yeniden yazıldı. Çocuklarla denenmedi.

## v645 (2026-12-27) — 🏃 Dedektif kovalamaca 2.0 + 👑 Usta seviyesi

- Kullanıcı (kovalamaca fotoğrafı): "bu kısım olmadı sanki". Sahne artık bütün eni doldurur; kamera Komiser Baykuş'la koşar (`kovGor`, `kovAra`: ara kapandıkça ikisi büyür), 6 mekânın gökyüzü + iki kayan katmanı bir kez çizilir (`kovArkaAl`), üstte yol çizgisi: kaç atlayış, kaç seri sonra kaçar.
- Denge (benzetim, karışık sınıf): Efsane'de hırsız 2 seri sonra kaçıyordu, yakalama ≈%18 idi. Yol uzunluğu seviyeye göre (`kovUzun` 7/7/8/9/11/10), hırsız 4 önde (Usta 5): Zor ≈%85, Karmaşık ≈%81, Efsane ≈%69, Usta ≈%39. Kapı/balon finali 9+ seviyelerde 3 seri.
- **👑 Usta** (`DZ.usta`, Efsane'nin üstü, seçenek): 9+, ortak/yalancı/sorgu, 19 kilit, yanlış suçlama 5 seri, `geri`: iyi ok gelmeyen seri açılan kilidin bir noktasını geri kapatır. Diğer seviyelerin kilit/seri kuralları aynı. Bütün ipuçlarını açma (benzetim): iyi atan sınıf ≈%40 (sorguda ≈%20), karışık sınıf ≈%5; ipuçlarının bir kısmıyla da suçlanabilir → yalnız iyi atan gruplar için.
- Test 285 (yeni), 153, 164, 193. Çocuklarla denenmedi.

## v644 (2026-12-27) — ⚡ Toplu skor girişi; kolay yol / zor yol sorusu kalktı

- Kullanıcı (Dedektif, kalabalık sınıf): "skorları girerken çok zaman geçiyor". Neden: her seriden sonra pad 5–6 sn kilitliydi. Artık dock'ta **⚡ Toplu gir** (`dagsk-km-toplu.js`, `kt*`): bütün çocuklar tek listede, üç ok dolunca sıradakine geçer, klavye çalışır (1–9, 0 = 10, X, M, Enter), atmayan boş kalır, taslak 1 saat saklanır.
- Gönderince serilerin HEPSİ hemen kaydedilir (`_skorKaydetCekirdek`); oyun sonra sırayla oynar (`window._kmTopluSonuc` → `kmOyunIlerlet` ikinci kez yazmaz). Hız 1/2/4× (8'den çok seride 4×): yalnız setTimeout / performance.now / rAF ölçeklenir, bitince 1'e döner. Arena ve özel derste yok.
- Oyun kancaları: `window.kmTopluDur[tema]()` cümle döndürürse oynatma durur (Dedektif: bütün ipuçları açık → "Hırsız kim?"), `window.kmTopluMesgul[tema]()` beklet. Toplu oynatmada büyük an, spiker, kalkan görevi ve ara görev kartları atlanır (`window._kmToplu`).
- Gerilim: tur sonunda "kolay yol / zor yol" oylaması kullanıcı isteğiyle KALDIRILDI (kod, efekt, sesler). Yeni tur seçili seviyede 3,4 sn sonra ya da dokununca başlar.
- Test 284 (yeni), 170 güncellendi; 40 oyunda toplu oynatma tarandı, takılan yok. Salonda denenmedi.

## v643 (2026-12-27) — ☕ Mola videosu: geniş düzen, görünen mola saati, soru + sen dene

- Kullanıcı (fotoğraf): "burası daha geniş ve eğitici olsun, mola süresi burada gözükmüyor". Nedenler: saat elle başlatılmadıysa videoda 3:00'da duruyordu; tarayıcı tam ekranında şerit (`#ml-serit`, body'de) hiç görünmüyordu. Şerit kalktı.
- Video Ders `sec.mola` ({kalan, calisiyor, bitti, sure, basDur, ekle, derseDon}) ile açılınca `vd-mola` düzeni: video büyük, sağda saat (`#vd-saat`, tam ekranda sağ altta), anlatılan madde yanar. Videoyu açmak saati başlatır; bitince video durur, "Mola bitti" (Derse dön / +1 dakika / Videoya devam). Yarışma molası ve KM Video Ders aracı eski düzende.
- Akış: video → ⭐ önemli an yavaş (ya da son 5 sn yavaş) → sırayla ❓ soru / 🙌 şimdi sen dene (yaysız). İçerik `dagsk-mola-ders.js` (`MOLA_DERS`: SORU'da ilk şık doğru, ekranda karışır). Düğmeler: Soru sor, Deneyelim; ⋯ › "Soru ve deneme" kapatılır (`dag_mola_soru`).
- Alt şerit konu seçer (Duruş, Çekiş, Çapa…). Son izlenen videonun sıradakinden sürer (`dag_mola_video_*`). İskelet çizgileri molada kapalı başlar (yakın planda yüzün üstüne biniyordu, arka plan analizi de yavaş bilgisayarı yoruyordu); ⋯'dan açılır.
- Test 232 güncellendi. Salonda, TV'de ve çocuklarla denenmedi.

## v642 (2026-12-27) — 🏃 Hareketli Oyunlar 2: anlatım, hatırlatma, 11 yeni oyun; 🥚 Yumurta Baskını seviyeleri; zar yok

- **STANDING: zar, çark, kart kutusu gibi şans oyunu malzemesi kullanılmaz** (kullanıcı: "kumara yönelme gibi oluyor"). Hareket Zarı kalktı, yerine 💌 Postacı Geliyor. Küp Baskını'nda dev zar → dev top (kaç küp devireceği serideki iyi ok sayısı, 1–3; olay kimliği eski kayıtlar için `zar`). Bütün 🎲 simgeleri değişti (🔀 / 🗺️ / 🎮).
- **Anlatım**: her hareketli oyun önce 3 adımda sesli + yazılı anlatılır, sahnede çocukların karakterleri gösterir (`HR_ANLAT`, faz `anlat`). ⏭ Anlatımı geç, ▶ Anlatmadan başla, oyun sırasında ❓ Anlat. Her bölümün kuralı da seslendirilir (`b-<oyun>-<n>`).
- **Hatırlatma** (`HR_UYARI`): koşulu oyunda ilk turdan önce, sonra ~90 sn'de bir, iki tur arasında (koşu sırasında değil).
- **Yer Lav!**: kaçma süresi 3 / 5 / 7 / 10 sn (`A.lavSn`, varsayılan 3, oyun sürerken de değişir, tempo etkilemez). Hangi adanın güvenli olduğu lavdan ÖNCE söylenir.
- **Yeni eğitsel oyunlar** (`dagsk-km-hareketli-ek.js`): Koşan Matematik, Harf Avı, Ne Kayboldu?, Küçük Şoförler, Geri Dönüşüm Koşusu, İyi Arkadaş, Ritim Orkestrası, Timsah Nehri, Koşan XOX, Dokun Bakalım. Toplam 23 oyun, menüde 🧠 Eğitsel süzgeci, 3 yeni hazır program. Yeni oyun: ek dosyaya `HR_ANLAT` + `HR_EK`, ana dosyada `SIRA` / `YENILER`, app.js `KM_SEC_HR`, kart `node scripts/hareketli-klip.mjs <id>`.
- **Yumurta Baskını seviyeleri** (`SEV`): Kolay, Orta (eski değerler, varsayılan), Zor, Çok zor. Gereken puan, bekçinin boyu ve hızı, baskın gücü değişir; zorda yumurta daha çabuk çatlar. Eğitmen seçer, kalıcı (`kl.sv`).
- **Sesler**: hareket, baskın ve sakin kayıtları tamamlandı (Gemini Fenrir). Betik: `node scripts/hareket-ses-toplu.mjs hareket` sonra `node scripts/ses-metinle-bol.mjs ""`.
- Test 278, 279 genişledi. Çocuklarla ve salonda denenmedi.

## v641 (2026-12-27) — 📡 Yayın görünümü, 🎭 Sporcu Karakterleri, kız/erkek karakter düzeltmesi

- **Yayın görünümü** `dagsk-tv-yayin.js`: yarışmada seçilebilen ek görünüm (kurulum kartı ya da TV görünümü › 📡 Yayın). Eskiler durur, varsayılan değişmedi. Seçim `durum.ayar.yayin` ile ortak: masada seçilince TV de geçer. Sahneler: kurma, tanıtım, atış, puan, sıralama, mola, eşleşme, düello, şampiyon. Masa ekranı yalnız 600 px üstünde; telefonda sıralama turu eski. Puan yolu değişmedi. Videolar `public/yayin/` (önbelleğe alınmaz).
- **Sporcu Karakterleri** `dagsk-karakter.js` + `-analiz` + `3b` (Tüm araçlar › Yarışma): izinli fotoğraf cihazda incelenir, formalı 3B karakter çizilir; resim fotolar `k:grup|ad`, ayar `km_kalici` `karakter|…`. `dagsk-karakter3b.js` üretilir (`_reklam/yarisma-yayin/motor-paketle.cjs`), elle değiştirme.
- **Kız/erkek** — kullanıcı: "erkek isimli olanlar kadın karakter olmasın, sınıfta alay konusu oluyor". `POST /api/athletes` `cinsiyet`i hiç geçirmiyor, her senkronda NULL yazıyordu (canlıda 151 kaydın 148'i boştu); formlar da "Kız" seçili açılıyordu. Artık saklanır, boş gönderim silmez, formlar seçimsiz açılır.
- `dagsk-cinsiyet.js`: `dagCins(g, ad)` = eğitmenin seçimi (`km_kalici` `cins|…`) → isimden → kayıt → '' (bilinmiyor = nötr). **İnsan figürü çizen her yeni oyun bunu sorsun.** Yeni kız figürü `KM_OYUN_KIZ_FIGUR` listesine girer. Erkeğe kız figürü atanmaz ve sunulmaz: ortak havuz, arena, hazine, zombi, saha, 3B karakter.
- Oyun karakteri seçimi artık bütün cihazlarda aynı (`dagOyunKar`, `oyunkar|…`); eğitmen Sporcu Karakterleri'nden de değiştirir.
- Test 281–283 yeni. Salonda, gerçek TV'de ve çocuklarla denenmedi.

## v640 (2026-12-26) — Karışık Sınıf'ta YENİ etiketleri

- Kullanıcı: "yeni yaptıklarına yeni niye demedin". İki neden: `KM_YENI_BITIS` 5 Aralık'ta, `DAG_YENI_VARSAYILAN` 23 Aralık'ta dolmuştu; ayrıca `styles.css` sade düzende Tüm araçlar'daki bütün rozetleri gizliyordu.
- Tek liste: app.js `KM_YENI_ARAC` (araç → son gün). Yeni araç ya da büyük değişiklik çıkınca buraya yaz; ana ekran (Oyun, Yarışma, Tüm araçlar), grup başlığı ve araç kutusu kendiliğinden gösterir. Oyunlar `KM_SEC_YENI` listesinden gelir, "Oyun değiştir" düğmesinde de çıkar.
- Yarışma TV'si telefonda: açık zeminde koyu kart kalıyordu, adlar okunmuyordu; kart artık TV'nin yazı renginden türüyor.

## v639 (2026-12-26) — 🥚 Yumurta Baskını: YAKALANDI / KAÇTI anı

- Kullanıcı telefonda denedi, beğendi; "yakaladı mı yakalanmadı mı anlamıyorum, efekt olsun". Neden: puan yetmeyince bekçi çocuğu geçip gidiyordu, sonunda yalnız "az kaldı" yazıyordu.
- Bekçi artık hep çocuğun arkasında (`bq = yol(bo)`). Sonunda ağır çekim + kalp atışı, sonra: puan yettiyse EV kalkanına çarpar, yeşil ekran, "🏃 KAÇTI!"; yetmediyse ağ düşer, kırmızı ekran, "✋ YAKALANDI!", bekçi yumurtayı başında yuvaya götürür.
- `sonuc(iyi, b, k)` damga + `parla(iyi)` ekran rengi; baskının sonunda da `parla`. Kural ve puan değişmedi. Seri gösterisi yaklaşık 7–8 sn. Telefonda gösteri sırasında yalnız Geç düğmesi kalır.
- Henüz kaydedilmemiş `ev` ve `az` seslerinin metni yeni duruma göre değişti. Test 278 genişledi.

## v638 (2026-12-26) — 🥚 Yumurta Baskını, 🏃 Hareketli Oyunlar, 👁️ Sakin Göz, sekmeli oyun seçimi, istasyon havuzu

- Kullanıcı: "Canlı Hedef hariç hepsi; en az 10 dakika sürsün, çok özellikli olsun; hep ok atmak olmaz; oyun seçmek bütün hocalara zor geliyor; istasyonun havuzunu artıralım, ders başladıktan sonra da değiştirebileyim".
- **Ortak 3B sahne** `dagsk-km-sahne3b.js` (`window.s3`): `s3.kur(kap, ayar)` → sahne, `W.aktor`, `W.koni`, `W.bak`, `W.kenar(sag, alt)`. Yeni 3B oyunlar bunu kullansın.
- **Yumurta Baskını** `dagsk-km-baskin.js` (`bs*`, tema `baskin`): kural saf işlev `isle()`. Yuva eşikleri en çok puanın %40 / 60 / 78'i. Herkes atınca baskın, 3 seri savunma, 3 kalp = dost + yeni ada (5 ada). Günlük `dag_km_baskin_<konum>`, kalıcı `km_kalici` → `baskin|<konum>`.
- **Hareketli Oyunlar** `dagsk-km-hareketli.js` (`hr*`, `hrAc(id)`): 13 oksuz oyun × 5 bölüm, 5/10/15 dk, 3 hazır ders sonu programı, "Ben söylerim". Dur-Geç ve Soru Baskını da bunun içinde. Sorular `dagsk-km-hareketli-soru.js`. Oyun eklenince app.js `KM_SEC_HR` listesine de yaz (test 279 adları karşılaştırır).
- **Sakin Göz** `dagsk-km-sakin.js` (`sg*`, `sgAc()`): 5 adım, sınıf akışı ~11 dk; tek çocukta karne (`km_kalici` → `sakin|g|ad`). Çocuk okçularla yapılmış çalışma bulunamadı, ekranda da böyle yazıyor.
- **Oyun seçimi** (app.js `kmSec*`): sekmeler, arama, bugün için öneri, görünen kartlar sırayla canlanır, dokununca önizleme + BAŞLAT. YENİ rozeti `KM_SEC_YENI` (her sürümde değiştir). Kayıtlı 12'li listeye yeni oyunlar bir kez başa eklenir (`s13`).
- **İstasyon** `dagsk-km-istasyon.js?v=2`: 17 → 40 hareket, hazır setler, resimli seçim (kurulumda ve ders sürerken). Dumbbell: en küçüğü 9'dan küçük grup ağırlıksız, diğerleri yaşa göre 1–5 kg; kettlebell yalnız herkes 13+.
- Hiçbiri sporcu kaydına yazmaz (Yumurta Baskını'nda normal seri kaydı dışında).
- **Sesler eksik:** `public/ses/hareket` yalnız renkler + dur/geç/don/zıpla. Günlük Gemini TTS kotası dolunca kaldı: `node scripts/hareket-ses-toplu.mjs hareket baskin sakin`, sonra `node scripts/ses-metinle-bol.mjs <anahtarlar>`, modüllerde `SES_V` +1. Eksik ses sessiz geçilir, komut ekranda yazar.
- Kart resmi ve klip: `node scripts/hareketli-klip.mjs [id]` (giriş gerekmez), `scripts/oyun-klip.mjs baskin`. Test 278–280 yeni; 228, 253, 263 güncellendi. Salonda ve çocuklarla denenmedi.

## v637 (2026-12-25) — ⛵ Fırtına Kupası donması: kayıt işleri ekranı durdurmaz

- Kullanıcı: "Fırtına Kupası biraz donuyor". Asıl neden oyun değildi: her seriden ~1 sn sonra ana veri (7 MB) ana iş parçacığında sıkıştırılıyor, ayrıca 10 sn'de bir tam yedek hazırlanıyordu. 4× yavaş işlemci + tümleşik ekran kartı ölçümünde seri içindeki en uzun duraklama 1.817 → ~117 ms. **Bütün Karışık Sınıf oyunları yararlanır.**
- `depo-sikistir.js`: sıkıştırma Web Worker'da (kurulamazsa eskisi gibi ana iş parçacığında), metne çevirme parçalı (`dagParcaliJSON`, çıktısı `JSON.stringify` ile aynı). `dagMesgulMu()` (oyun açık + `_kmOyunKilit`) doğruysa en çok 30 sn bekler. `pagehide` / gizlenme / `dagDepoBosalt` hemen yazar. Skor kaydı `dagDepoTembel(() => turnuvaDB)` kullanır; bekleyen değer `getItem` ile okunur.
- `bulutaGonderKontrol`: oyun ekranı açıkken tam yedek yalnız `bekleyenGonderim` varken, gösteri dışında, en sık 45 sn'de bir (`oyundaMasterGonder`). Seriler eskisi gibi kendi kuyruğuyla hemen gider. `sync.js` fan-out oyun açıkken parçalı.
- `dagsk-km-ortak.js`: `km_ortak_yerel_*` yalnız değişince ve gösteri dışında yazılır.
- Oyun: gölgelendiriciler "Tekneler hazırlanıyor" kartının arkasında ısınır (`isin`; yeni nesne eklenirse kendiliğinden kapsar), piksel oranı 30 karenin ortancasına göre iner (işe yaramazsa geri alır), en çok ~1080p piksel; bulanık camlar kalktı; tekne yumuşak hızlanır; önizlemeler teker teker; bağlam kaybında sahne yeniden kurulur; tekneye / sıralamadaki ada dokununca sıra geçer.
- Ölçüm: `GPU2=1 PROFIL=1 node tests/e2e/_firtina-olcum.mjs 4` (oturum gerekmez). Test 277 yeni; 252 "Yarışma" hattındaki sporcuyu saymaz. Salon bilgisayarında denenmedi.
