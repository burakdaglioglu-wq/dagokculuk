// 🔓 v691 (kullanıcı: "Milo'da da kilit Dağ'daki gibi 15 dakika açık kalsın"): DAĞ 247'nin Milo karşılığı. PIN yanıtı sahte (gerçek deneme sayacına dokunmaz).
import { sayfaAc, dogrula, esit, miloOturumAl, B } from '../yardimci.mjs';
export default async function ({ log }) {
  const tok = await miloOturumAl(), { ctx, p, hatalar } = await sayfaAc({ girisli: false, genislik: 390, yukseklik: 844 });
  try {
    await ctx.addInitScript((x) => { try { localStorage.setItem('milo_oturum', x); localStorage.setItem('milo_kagit_aktarim_2026_10', '1'); } catch (e) {} }, tok);
    await p.route('**/giris/aidat-dogrula', (r) => { const ok = r.request().postDataJSON().pin === '12345678'; return r.fulfill({ status: ok ? 200 : 401, json: ok ? { ok: true } : { error: 'yanlis-pin' } }); });
    await p.route('**/giris/cikis', (r) => r.fulfill({ json: { ok: true } })); // test oturumu silinmesin
    await p.goto(B + '/milo/'); await p.waitForFunction(() => typeof miloUygulamayaGir === 'function' && typeof mgvCiz === 'function', null, { timeout: 30000 }); await p.evaluate(() => miloAntrenorGirisAc()); await p.waitForFunction(() => miloOturum && miloUyeler.length, null, { timeout: 20000 });
    const kilit = '#milo-aidat-kilit-pin', git = (...l) => p.evaluate((x) => x.forEach((k) => miloSekme(k)), l), eskit = (dk) => p.evaluate((d) => { _miloAidatSon = Date.now() - d * 60000; }, dk), kilitli = () => p.waitForSelector(kilit, { state: 'attached', timeout: 40000 });
    const ac = async () => { await kilitli(); await p.evaluate(() => miloAidatKilitAc('12345678').then(() => miloAidatCiz())); await p.waitForSelector('#milo-aidat-sek'); await p.evaluate(() => document.querySelectorAll('.ak-pen').forEach((x) => x.remove())); };
    await git('aidat'); await kilitli(); await p.evaluate(() => miloAidatKilitAc('000000')); esit(await p.evaluate(() => miloAidatAcik), false, 'yanlış PIN açtı'); await ac();
    await git('genel', 'uyeler', 'aidat'); await p.waitForTimeout(800); esit(await p.locator(kilit).count(), 0, 'gezinince kilitlendi'); esit(await p.evaluate(() => miloAidatAcik), true, 'gezinince açık kalmalı');
    await eskit(14); await p.keyboard.press('Shift'); dogrula(await p.evaluate(() => Date.now() - _miloAidatSon < 5000), 'Aidat\'ta dokunuş süreyi yenilemeli');
    await git('uyeler'); await eskit(14); await p.keyboard.press('Shift'); dogrula(await p.evaluate(() => Date.now() - _miloAidatSon > 800000), 'başka sekmedeki dokunuş yenilememeli');
    await eskit(16); await git('aidat'); await kilitli(); esit(await p.evaluate(() => miloAidatAcik), false, 'dönüşte kilit');
    await ac(); await eskit(16); await p.keyboard.press('Shift'); esit(await p.evaluate(() => miloAidatAcik), false, 'süre dolduktan sonraki dokunuş kilidi uzatmamalı'); await p.evaluate(() => miloAidatCiz()); await ac(); await eskit(16); await kilitli(); // ekranda dururken 30 sn'lik bakış
    await ac(); await git('genel'); await eskit(16); await p.evaluate(() => miloSirketAc()); await kilitli(); esit(await p.locator('#isl-kok').count(), 0, 'süre dolunca Şirket yönetimi açılmamalı'); await p.evaluate(() => { _miloSirketBekle = false; });
    await ac(); await p.evaluate(() => miloUygulamayaGir()); esit(await p.evaluate(() => miloAidatAcik), false, 'yeniden girişte kilit'); await git('aidat');
    await ac(); await p.evaluate(() => miloCikisYap()); await p.waitForFunction(() => !miloOturum); esit(await p.evaluate(() => miloAidatAcik), false, 'çıkışta kilit');
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | ')); log('Milo: gezinme açık, dokunuş yeniler, 15 dk kilit (dönüşte, ekranda, Şirket yönetiminde), giriş ve çıkış kilitler');
  } finally { await ctx.close(); }
}
