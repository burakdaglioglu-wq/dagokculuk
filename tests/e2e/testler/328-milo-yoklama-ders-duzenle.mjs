// 📅 Milo yoklamadan "Dersi düzenle" (2027-01-02, v697): ders penceresi açılır, sporcu taşınır, kapanınca yoklama yeni kayıtla yenilenir.
import { sayfaAc, dogrula, esit, miloApi, miloOturumAl, benzersiz, yataydaTasmaYok, B } from '../yardimci.mjs';
export default async function () {
  const tok = await miloOturumAl(), im = benzersiz('E2E'), G = im + ' Grup', UYE = im + ' Deneme', gun = new Date().getDay(), ids = [];
  const { ctx, p, hatalar } = await sayfaAc({ girisli: false, genislik: 390, yukseklik: 844 });
  const P = (yol, method, body) => miloApi(yol, { method, body: body && JSON.stringify(body) });
  const uyeler = async (id) => (await miloApi('/antrenman-programi')).d.slots.find((s) => s.id === id).katilimcilar.filter((k) => !k.bit || k.bit > new Date().toLocaleDateString('en-CA')).map((k) => k.ad);
  try {
    esit((await P('/members', 'POST', { grup: G, ad: UYE })).s, 200, 'üye');
    for (const [g, b, s] of [[gun, '06:10', '07:00'], [(gun + 1) % 7, '06:20', '07:10']]) ids.push((await P('/antrenman-programi', 'POST', { grup: G, gunler: [g], baslangicSaat: b, bitisSaat: s })).d.id);
    dogrula(ids[0] && ids[1], 'dersler'); await P('/antrenman-programi/' + ids[0] + '/katilimci', 'POST', { grup: G, ad: UYE });
    await ctx.addInitScript((x) => { try { localStorage.setItem('milo_oturum', x); localStorage.setItem('milo_kagit_aktarim_2026_10', '1'); } catch (e) {} }, tok);
    await p.goto(B + '/milo/'); await p.waitForFunction(() => typeof miloUygulamayaGir === 'function' && typeof maDersDuzenle === 'function', null, { timeout: 30000 });
    await p.evaluate(() => miloAntrenorGirisAc()); await p.waitForFunction(() => miloOturum && miloUyeler.length, null, { timeout: 20000 });
    await p.evaluate(() => miloSekme('analiz'));
    const kart = p.locator('.ma-kart').filter({ hasText: '06:10' }).filter({ hasText: im }).first(); await kart.waitFor({ timeout: 20000 });
    dogrula(await kart.locator('.ma-kisi', { hasText: UYE }).count(), 'kayıtlı görünmeli'); dogrula(await yataydaTasmaYok(p), 'taşma');
    await kart.locator('.ma-duzenle').scrollIntoViewIfNeeded(); if (process.env.EKRAN) await p.screenshot({ path: process.env.EKRAN + '/milo1.png' });
    await kart.locator('.ma-duzenle').click(); await p.waitForSelector('#milo-ders-roster-modal .mdp'); await p.evaluate((k) => { mdpKisiAc(k); mdpKmod('tasi'); }, G + '|' + UYE);
    if (process.env.EKRAN) await p.screenshot({ path: process.env.EKRAN + '/milo2.png' });
    await p.locator('.mdp-hedefler button', { hasText: '06:20' }).filter({ hasText: im }).click(); await p.locator('.mdp-panel-alt .mdp-kucuk').click();
    await p.waitForFunction(() => !_mdp.acik); await p.evaluate(() => miloDersRosterKapat());
    await p.waitForFunction((ad) => { const k = [...document.querySelectorAll('.ma-kart')].find((x) => x.textContent.includes('06:10') && x.querySelector('.ma-duzenle')); return k && !k.textContent.includes(ad); }, UYE, { timeout: 15000 });
    esit((await uyeler(ids[0])).length, 0, 'eski dersten çıktı'); esit((await uyeler(ids[1])).join(), UYE, 'yeni derse geçti');
    dogrula(!hatalar.length, 'konsol: ' + hatalar.join(' | '));
  } finally {
    for (const id of ids) if (id) await P('/antrenman-programi/' + id, 'DELETE');
    await P('/members/' + encodeURIComponent(G) + '/' + encodeURIComponent(UYE), 'DELETE'); await ctx.close();
  }
}
