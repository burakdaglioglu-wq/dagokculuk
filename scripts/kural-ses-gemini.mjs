// Oyun kural sesleri — Gemini TTS ile "maç spikeri" okuması (v474).
// Anahtar repoya YAZILMAZ: GEMINI_API_KEY ortam değişkeni ya da kullanıcı klasöründeki ~/.dagsk-gemini-key dosyası.
//   node scripts/kural-ses-gemini.mjs ornek [ses1,ses2,...]   → _ses-ornek/<n>-<ses>.mp3 (blok metni, karşılaştırma)
//   node scripts/kural-ses-gemini.mjs hepsi <ses> [tema...]    → public/ses/kural/<tema>.mp3 (sonra dagsk-km-an.js KURAL_SES_V +1)
// ffmpeg PATH'te ya da FFMPEG ortam değişkeninde olmalı. Metinler KURAL (dagsk-km-an.js) ile aynı anlamı taşır, kural uydurulmaz.
import fs from 'fs'; import os from 'os'; import path from 'path'; import { execFileSync } from 'child_process';
const KOK = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const ANAHTAR = (process.env.GEMINI_API_KEY || (() => { try { return fs.readFileSync(path.join(os.homedir(), '.dagsk-gemini-key'), 'utf8'); } catch (e) { return ''; } })()).trim();
if (!ANAHTAR) { console.error('Anahtar yok: GEMINI_API_KEY ya da ~/.dagsk-gemini-key'); process.exit(1); }
const FF = process.env.FFMPEG || 'ffmpeg';
// v520: talimat "YÖNETMEN NOTU (bunu okuma)" + "#### METİN" yapısında (an-ses-gemini.mjs v478 ile aynı). Eski düz talimatı 3.8 modelleri
// SESLİ OKUYORDU: v474–v519 kural / motor / hayalet kayıtlarının başında ~15 sn talimat vardı (v520'de kırpıldı). Uzun çıkan kayıt reddedilir.
const TARZ = 'YÖNETMEN NOTU (bunu okuma): Heyecanlı bir Türk maç spikeri, okçuluk sınıfındaki çocuklara sesleniyor. Enerjik, sıcak, doğal; acele etmeden, net ve orta tempoda. Ünlemlerde coş, üç noktada kısa bir gerilim beklemesi yap. Yalnızca METİN altındakini aynen oku, başka hiçbir şey söyleme.';
const ustSure = (m) => Math.max(4, String(m).replace(/[^\p{L}\p{N}]/gu, '').length * 0.13 + 2.5); // metnin makul en uzun süresi (sn)
export const SPIKER = {
  topsavasi: 'Korsanlar geliyor! Her iyi ok, korsan gemisine bir top atar! Gemiyi batırın, sıradaki korsan gelsin! Ama dikkat... zayıf seri korsana barut verir. Dört turda bize çarpar! Hazır mısınız?',
  kacis: 'Yelkenler açıldı! Her ok yelkenleri dolduruyor! Zayıf seride korsan yaklaşıyor... Yakalanmadan adaya kaçın! Hadi!',
  filo: 'Herkesin kendi gemisi var! Dokuz ve on atan, arkadan rüzgârı alır! Hadi bakalım... adaya yelken açın!',
  catikosu: 'Ninjalar hazır! Her ok ninjanı koşturur! Çatı arasını atlamak için... yarı puan lazım! Kapıya varın!',
  ejderkule: 'Muhafız kapıda! Her ok ona bir shuriken atar! Hep birlikte muhafızı düşürün... ve kuleye tırmanın!',
  zombi: 'Dikkat! Zombiler geliyor! Zayıf seri zombiye yem olur! Kırmızı ve sarı ok... panzehir! İki arkadaş birlikte, ısırılanı kurtarabilir!',
  tahta: 'Takımlar sahada! İyi ok takımını ileri götürür! Sonunda dev taş bekliyor... ve onu bütün takımlar birlikte yıkacak!',
  timsah: 'Şşşt... dev uyuyor. İyi ok kovaya balık atar, nehre taş koyar! Kötü ok gürültü yapar... ve dev uyanır! Dev uyanmadan karşıya geçin!',
  bomba: 'Fitil yanıyor! İyi ok süre kazandırır! İmha ekibi renge atar, o renkteki kablo kesilir! Bütün kablolar kesilince... bomba söner!',
  blok: 'Dikkat dikkat! Karşımızda dev bir canavar var! Hep birlikte vuruyoruz! Sarı ok... kritik vuruş! Ve herkes atınca, canavar yıkılıyor! Hazır mısınız? Başlıyoruz!',
  canavar: 'Arena hazır! Hep birlikte canavarı deviriyoruz! Göğsünde parlayan renge giren ok... iki kat vurur! Başlıyoruz!',
  motor: 'Motor gösterisi başlıyor! Her ok... bir atlayış! On gelirse takla, X gelirse çifte takla! Iska gelirse... mindere uçuyoruz! Hazır mısınız?',
  kup: 'Küp baskını başlıyor! Her ok... kırmızı küp patlatır! On ve dokuz, üç küp! X gelirse... süper ok! Oda temizlenince kafesteki arkadaşlarımız kurtulur! Dev Küp zıplayınca hep birlikte eğiliyoruz! Hazır mısınız?',
  parkur: 'Ninja parkuru başlıyor! Her ok... bir engel! İyi ok taklayla geçer, zayıf ok kenara tutunur! X gelirse... ninja gücü! Cam kapıya gelince hep birlikte bağırıyoruz: Kİ-AY! Hazır mısınız?',
  hayalet: 'Konakta hayaletler saklanıyor! Fenerin baktığı eşyaya iyi ok atarsan... hayaleti yakalarsın! Zayıf ok atarsan, hayalet kaçar... ama nereye kaçtığını görürsün, peşinden! Süre dolmadan hepsini kavanoza koyun!',
  hapsirik: 'Her ok yaratığı gıdıklıyor! Çubuk dolunca... hapşırır! Ve masal kitabımıza yeni bir sayfa eklenir!'
};
const API = 'https://generativelanguage.googleapis.com/v1beta';
async function modelSec() {
  if (process.env.GEMINI_TTS_MODEL) return process.env.GEMINI_TTS_MODEL;
  const r = await fetch(API + '/models?pageSize=200', { headers: { 'x-goog-api-key': ANAHTAR } }); const j = await r.json();
  if (!r.ok) throw new Error('model listesi: ' + r.status + ' ' + JSON.stringify(j).slice(0, 200));
  const tts = (j.models || []).map((m) => m.name.replace('models/', '')).filter((n) => /tts/i.test(n));
  console.log('TTS modelleri:', tts.join(', '));
  // en yeni sürüm önce; "lite" ve "preview" geride. Kapalı/kotası yoksa oku() sıradakine geçer.
  const puan = (n) => parseFloat((/gemini-(\d+(?:\.\d+)?)/.exec(n) || [0, 0])[1]) * 10 - (/lite/.test(n) ? 5 : 0) - (/preview/.test(n) ? 1 : 0) + (/pro/.test(n) ? 0.5 : 0);
  return tts.sort((a, b) => puan(b) - puan(a));
}
let MODELLER = [];
async function oku(_m, ses, metin, cikti) {
  for (let deneme = 1; ; deneme++) {
    const model = MODELLER[0];
    const r = await fetch(`${API}/models/${model}:generateContent`, { method: 'POST', headers: { 'x-goog-api-key': ANAHTAR, 'content-type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: process.env.YALIN ? metin : TARZ + '\n\n#### METİN\n' + metin /* YALIN=1 (v676): talimat hiç gönderilmez; 3.8 modelleri her tür talimatı sesli okudu */ }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: ses } } } } }) });
    const j = await r.json();
    const d = j && j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts && j.candidates[0].content.parts.find((p) => p.inlineData);
    if (r.ok && d) {
      const pcm = path.join(os.tmpdir(), 'dagsk-tts.pcm'); fs.writeFileSync(pcm, Buffer.from(d.inlineData.data, 'base64'));
      const oran = (/rate=(\d+)/.exec(d.inlineData.mimeType || '') || [0, 24000])[1];
      execFileSync(FF, ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', String(oran), '-ac', '1', '-i', pcm, '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,loudnorm=I=-14:TP=-1.5', '-ar', '44100', '-b:a', '96k', cikti]);
      const sn = +execFileSync((FF.replace(/ffmpeg(\.exe)?$/i, 'ffprobe$1') || 'ffprobe'), ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', cikti]).toString().trim();
      if (sn > ustSure(metin)) { fs.unlinkSync(cikti); throw new Error(path.basename(cikti) + ': ' + sn.toFixed(1) + ' sn (en çok ' + ustSure(metin).toFixed(1) + ') — model metin dışında bir şey okudu, kayıt silindi'); }
      return;
    }
    // ücretsiz katmanda bu model hiç yoksa (kota 0 / izin yok) bir sonrakine geç
    if ((r.status === 403 || (r.status === 429 && /limit: 0|free_tier/i.test(JSON.stringify(j)))) && MODELLER.length > 1) { console.log('  ' + model + ' ücretsiz anahtarda kapalı → ' + MODELLER[1]); MODELLER.shift(); deneme = 0; continue; }
    if (deneme >= 4) throw new Error(ses + ': ' + r.status + ' ' + JSON.stringify(j).slice(0, 300));
    console.log('  tekrar deneniyor (' + r.status + ')…'); await new Promise((ok) => setTimeout(ok, 8000 * deneme)); // ücretsiz katmanda dakika sınırı
  }
}
const [, , kip = 'ornek', a1, ...geri] = process.argv;
const _ms = await modelSec(); MODELLER = Array.isArray(_ms) ? _ms : [_ms]; const model = MODELLER[0]; console.log('model sırası:', MODELLER.join(' → '));
if (kip === 'ornek') {
  const sesler = (a1 || 'Fenrir,Puck,Orus,Sadachbia,Algenib,Charon').split(',');
  const dir = path.join(KOK, '_ses-ornek'); fs.mkdirSync(dir, { recursive: true });
  for (const [i, s] of sesler.entries()) { await oku(model, s, SPIKER.blok, path.join(dir, `${i + 1}-${s}.mp3`)); console.log('✓', i + 1, s); }
} else if (kip === 'motor') {
  // v519 Piksel Motor Gösterisi: her hareketin spiker sesi → public/ses/motor/<id>.mp3 (dagsk-km-motor.js MT_SES)
  const MOTOR = { x: 'Çifte takla! İnanılmaz!', on: 'Takla! Muhteşem!', dokuz: 'Süpermen!', sekiz: 'Eller havada!', yedi: 'Şaha kalktı!', alti: 'Güzel atlayış!', bes: 'Temiz geçti!', dort: 'Zor geçti... ama geçti!', uc: 'Aman! Arka teker takıldı!', minder: 'Mindere düştü... ama sorun yok!', kaza: 'Kaza! Ama ayağa kalktı... bravo!', arena: 'Yeni arena açıldı!', tur: 'Herkes atladı! Harika bir gösteri!',
    // v528 hareket çeşitleri (her puanın birden çok hareketi var)
    x2: 'Süpermen takla! Akıl almaz!', x3: 'Burgulu takla! Vay canına!', x4: 'Mum duruşlu takla! İnanılmaz!', on2: 'Öne takla! Müthiş!', on3: 'Üç yüz altmış derece burgu!', on4: 'Uçan takla! Harika!',
    dokuz2: 'Mum duruşu! Bravo!', dokuz3: 'Uçan adam!', sekiz2: 'Bacak savurdu!', sekiz3: 'Kankan!', sekiz4: 'Tembel adam! Ne rahat!', yedi2: 'Tek ayak!', yedi3: 'Yan yatış!',
    alti2: 'Topuk vuruşu!', alti3: 'El salladı!', bes2: 'Sakin bir iniş.', bes3: 'Seyirciye selam verdi!', dort2: 'Ayağı kaydı... ama geçti!', dort3: 'Sert iniş... ama geçti!',
    uc2: 'Kıl payı geçti!', uc3: 'Seke seke geçti!', minder2: 'Sürücü mindere uçtu... ama sorun yok!', minder3: 'Minderde zıpladı! Hoppala!', kaza2: 'Motor stop etti! Pıt pıt pıt...', kaza3: 'Motor kaçtı! Yakala onu!' };
  const dir = path.join(KOK, 'public/ses/motor'); fs.mkdirSync(dir, { recursive: true }); const ses = a1 || 'Fenrir'; const sec = geri.length ? geri : Object.keys(MOTOR);
  for (const k of sec) { await oku(model, ses, MOTOR[k], path.join(dir, k + '.mp3')); console.log('✓', k); }
} else if (kip === 'hayalet') {
  // v520 Hayalet Avcıları: an sesleri → public/ses/hayalet/<id>.mp3 (dagsk-km-hayalet.js klip)
  const HAYALET = { kapi: 'Hangi kapıyı açalım? A mı... B mi... C mi? El kaldırın!', ac: 'Gıcırrrt... Kapı açıldı! Hayaletler saklanıyor!', temiz: 'Oda temiz! Bütün hayaletler kavanozda!', gece: 'Süre doldu! Hayaletler pencereden kaçıyor!', patron: 'Dikkat! Konağın patronu karşınızda!', final: 'Konak tertemiz! Harikasınız, hayalet avcıları!', isik: 'Işıklar söndü! İlk iyi ok... ışığı yakar!', dans: 'Eşyalar dans ediyor! Gözünüzü ayırmayın!',
    // v676 3B görünüm (dagsk-km-hayalet-3b.js KLIP)
    kural3: 'Odada hayaletler saklanıyor! Bekleyenler bulur... atan iyi okla yakalar! Zayıf okta hayalet kaçar! Kavanozlar dolunca ışıklar yanar!', kapi3: 'Hangi kapıyı açalım? Sınıf seçsin!', dinle: 'Şşşt... Dinleyin!', uyku: 'Şşşt... Uyuyor. Sessiz olun!', saka: 'Gözünüzü ayırmayın! Birazdan karıştıracak!', utan: 'Gözlerinizi kapatın! Üç diyene kadar bakmak yok!', bildi: 'Bildiniz! Hayalet şaşırdı!' };
  const dir = path.join(KOK, 'public/ses/hayalet'); fs.mkdirSync(dir, { recursive: true }); const ses = a1 || 'Fenrir'; const sec = geri.length ? geri : Object.keys(HAYALET);
  for (const k of sec) { await oku(model, ses, HAYALET[k], path.join(dir, k + '.mp3')); console.log('✓', k); }
} else if (kip === 'hepsi') {
  if (!a1) throw new Error('ses adı gerekli');
  const dir = path.join(KOK, 'public/ses/kural'); const temalar = geri.length ? geri : Object.keys(SPIKER);
  for (const t of temalar) { await oku(model, a1, SPIKER[t], path.join(dir, t + '.mp3')); console.log('✓', t); }
}
