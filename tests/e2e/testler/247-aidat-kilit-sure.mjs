// 🔓 Aidat kilidi süresi (v600, kullanıcı: "şifreyi girdim, sayfadan çıkana kadar burayı rahat gezebileyim ya da 15 dakika aidata tıklamazsam kilit sorsun").
// PIN girilince başka sekmeye gidip dönmek kilitlemez; Aidat'ta dokunuş süreyi yeniler; 15 dk dokunulmazsa kilit sorar (hem dönüşte hem ekranda dururken); Çıkış kilitler.
// PIN denemesi sahte yanıtla (gerçek kilit sayacına dokunmaz).
import { sayfaAc, uygulamaAc, yoneticiAc, dogrula, esit } from '../yardimci.mjs';
export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 800 });
  try {
    await uygulamaAc(p); await yoneticiAc(p); await p.waitForTimeout(500);
    await p.evaluate(() => { const f = window.fetch; window.fetch = (u, o) => { if (String(u).indexOf('/api/giris/aidat-dogrula') === 0) { const ok = JSON.parse(o.body).pin === '12345678'; return Promise.resolve(new Response(JSON.stringify(ok ? { ok: true } : { error: 'yanlis-pin' }), { status: ok ? 200 : 401, headers: { 'content-type': 'application/json' } })); } return f(u, o); }; localStorage.removeItem('dag_aidat_kilit_yazi'); _aidatKilitAcikMi = false; yoneticiSekme('aidat'); });
    await p.waitForSelector('#akl'); await p.evaluate(() => document.activeElement && document.activeElement.blur()); await p.keyboard.type('12345678'); await p.keyboard.press('Enter');
    await p.waitForFunction(() => _aidatKilitAcikMi && !document.getElementById('akl'), null, { timeout: 10000 });
    // başka sekmelere gidip dönmek kilitlemez
    await p.evaluate(() => { yoneticiSekme('panel'); yoneticiSekme('kisiler'); yoneticiSekme('aidat'); }); await p.waitForTimeout(400);
    esit(await p.evaluate(() => _aidatKilitAcikMi && !document.getElementById('akl')), true, 'gezinince açık kaldı');
    // Aidat'ta dokunuş süreyi yeniler
    await p.evaluate(() => { _aidatSon = Date.now() - 14 * 60000; }); await p.mouse.click(700, 400); dogrula(await p.evaluate(() => Date.now() - _aidatSon < 5000), 'dokunuş süreyi yeniledi');
    // 16 dk dokunulmadı → dönüşte kilit
    await p.evaluate(() => { yoneticiSekme('panel'); _aidatSon = Date.now() - 16 * 60000; yoneticiSekme('aidat'); }); await p.waitForSelector('#akl', { timeout: 5000 });
    esit(await p.evaluate(() => _aidatKilitAcikMi), false, '15 dk sonra kilitlendi');
    // ekranda dururken de kilitlenir (30 sn'lik bakış)
    await p.keyboard.type('12345678'); await p.keyboard.press('Enter'); await p.waitForFunction(() => _aidatKilitAcikMi && !document.getElementById('akl'), null, { timeout: 10000 });
    await p.evaluate(() => { _aidatSon = Date.now() - 16 * 60000; }); await p.waitForSelector('#akl', { timeout: 40000 }); dogrula(true, 'ekranda beklerken kilitlendi');
    // Çıkış kilitler
    await p.keyboard.type('12345678'); await p.keyboard.press('Enter'); await p.waitForFunction(() => _aidatKilitAcikMi, null, { timeout: 10000 });
    await p.evaluate(() => yoneticiPaneliKapat()); esit(await p.evaluate(() => _aidatKilitAcikMi), false, 'çıkışta kilitlendi');
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log('gezinme açık, dokunuş yeniler, 15 dk → kilit (dönüşte + ekranda), çıkış kilitler');
  } finally { await ctx.close(); }
}
