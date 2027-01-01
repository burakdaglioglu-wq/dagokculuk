// v653 (kullanıcının telefonu: "Kadroda eğitmen yok", oysa kadroda 6 kişi vardı): cihazda kadro boşken Para formu eğitmenleri sunucudan almalı;
// "melek ödeme" notlu eski gider düzeltilirken Eğitmen seçilince Melek kendiliğinden seçilir, ayrılan da listede olur.
import { sayfaAc, uygulamaAc, yoneticiAc, dogrula, esit, api, benzersiz } from '../yardimci.mjs';
export default async function ({ log }) {
  const im = benzersiz('Mel'), a = 'psn_e2e_a' + im, b = 'psn_e2e_b' + im;
  await api('/api/personnel', { method: 'POST', body: JSON.stringify({ id: a, ad: im + ' PORSUK' }) }); await api('/api/personnel', { method: 'POST', body: JSON.stringify({ id: b, ad: 'Ayrılan ' + im }) });
  await api('/api/meta/personel_bilgi', { method: 'PUT', body: JSON.stringify({ value: JSON.stringify({ [b]: { durum: 'ayrildi', t: Date.now() } }) }) });
  const gid = (await api('/api/gider', { method: 'POST', body: JSON.stringify({ tarih: '2026-11-04', kategori: 'Diğer', aciklama: im.toLowerCase() + ' ödeme', tutar: 20000, yontem: 'nakit' }) })).d.id;
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 390, yukseklik: 844 });
  try {
    await p.route('**/api/personnel', (r) => r.fulfill({ status: 401, body: '{}' })); // giriş yapılmadan önceki eşitleme
    await uygulamaAc(p); await p.waitForTimeout(2500); await p.unroute('**/api/personnel');
    await p.evaluate(() => { personelDB = []; _aidatKilitAcikMi = true; _aidatSon = Date.now(); }); await yoneticiAc(p, 'panel');
    await p.evaluate(() => yonParaGit('hareket')); await p.waitForFunction((x) => typeof _psBilgi !== 'undefined' && _psBilgi[x] && psBul(x), b, { timeout: 15000 }); await p.waitForSelector('#pr-ara'); await p.fill('#pr-ara', im.toLowerCase());
    await p.locator('#pr-hl .sat').first().click(); await p.locator('#pr-ort .cip button', { hasText: /^Eğitmen$/ }).click();
    await p.waitForSelector('#pr-ort .kimler button');
    esit(await p.locator('#pr-ort .kimler .on b').innerText(), im + ' PORSUK', 'nottaki isim seçili gelmeli');
    dogrula(/ayrıldı/.test(await p.locator('#pr-ort .kimler button', { hasText: 'Ayrılan ' + im }).innerText()), 'ayrılan listede yok');
    if (process.env.E2E_EKRAN) await p.screenshot({ path: process.env.E2E_EKRAN + '-kim.png' });
    await p.locator('#pr-ort .btn.a').click(); await p.waitForFunction(() => !document.getElementById('pr-ort'), null, { timeout: 8000 });
    const g = (await api('/api/gider')).d.giderler.find((x) => x.id === gid); dogrula(g.personel === a && g.kategori === 'Eğitmen', 'bağlanmadı ' + JSON.stringify(g));
    await p.evaluate((id) => psProfilAc(id), a); await p.waitForFunction(() => /20\.000/.test((document.querySelector('#ps-toplam .ps-top b') || {}).textContent || ''), null, { timeout: 8000 });
    esit(hatalar.length, 0, hatalar.join(' | ')); log('boş cihazda kadro sunucudan geldi, nottaki isim seçildi, profilde 20.000');
  } finally {
    await p.evaluate((l) => { personelDB = personelDB.filter((x) => !l.includes(x.id)); personeliKaydet(); }, [a, b]).catch(() => {});
    await ctx.close(); await api('/api/gider/' + gid, { method: 'DELETE' }); for (const x of [a, b]) await api('/api/personnel/' + x, { method: 'DELETE' });
  }
}
