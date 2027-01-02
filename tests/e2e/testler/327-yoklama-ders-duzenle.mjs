// 📅 Yoklamadan ders programı (2027-01-02, v697). Kullanıcı: "Bu kısımda da ders programını yönetmek istiyorum bazı sporcular bu derste değil mesela".
// Gerçek (yerel) programda iki deneme dersi açılır: Dersi düzenle → toplu taşı, geri al, toplu çıkar, ders dışı geleni kaydet; 🗑 üç seçenek
// (yalnız bugün programı değiştirmez); "geldi" işaretli bugünkü listede kalır; 390 ve 1280 px taşma yok. Dersler ve kayıtlar sonda silinir.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit, api } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 390, yukseklik: 844 });
  const ids = []; let yedek = null;
  const J = async (yol, method, body) => (await api(yol, { method, body: body && JSON.stringify(body) })).d || {};
  const uye = (id) => p.evaluate((id) => fetch('/api/antrenman-programi').then((r) => r.json()).then((d) => (d.slots.find((s) => s.id === id).katilimcilar || []).map((k) => k.ad).sort()), id);
  const bekle = () => p.waitForFunction(() => _ks.duzen && !_ks.duzen.is, null, { timeout: 15000 });
  const sig = async (ad) => { esit(await p.evaluate(() => { const e = document.getElementById('ks-ekran'); return e.scrollWidth <= e.clientWidth + 1 && [...e.querySelectorAll('button')].every((b) => b.scrollWidth <= b.clientWidth + 2); }), true, ad + ' taşma'); };
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'skor');
    yedek = await p.evaluate(() => ({ liste: JSON.stringify(_kmListe), slot: localStorage.getItem(kmDersSlotAnahtar()), yok: JSON.stringify(otomatikYoklamaDB[bugunISO()] || {}) }));
    const k = await p.evaluate(() => { const l = []; for (const g of ['buyukler', 'yildizlar', 'kucukler', 'minikler']) for (const ad of Object.keys(turnuvaDB[g] || {})) { const s = turnuvaDB[g][ad]; if (l.length < 5 && !s.pasif && !s.donduruldu && ksTurSporcuOk(g, ad)) l.push({ g, ad }); } return l; function ksTurSporcuOk(g, ad) { return typeof kisiTuru !== 'function' || kisiTuru(g, ad) === 'sporcu'; } });
    esit(k.length, 5, 'yerel veride 5 sporcu');
    const gun = new Date().getDay();
    for (const [g, b, s] of [[[gun], '06:10', '07:00'], [[(gun + 1) % 7, (gun + 3) % 7], '06:20', '07:10']]) ids.push((await J('/api/antrenman-programi', 'POST', { grup: 'minikler', gunler: g, baslangicSaat: b, bitisSaat: s, kapasite: 2 })).id);
    dogrula(ids[0] && ids[1], 'deneme dersleri açılmadı');
    for (const x of k.slice(0, 4)) await J('/api/antrenman-programi/' + ids[0] + '/katilimci', 'POST', { grup: x.g, ad: x.ad });
    await p.evaluate(({ k, id }) => {
      _kmListe = k.slice(); _kmListeKaydet(); const t = bugunISO(); if (!otomatikYoklamaDB[t]) otomatikYoklamaDB[t] = {};
      k.forEach((x) => delete otomatikYoklamaDB[t][x.ad]);
      otomatikYoklamaDB[t][k[0].ad] = { saat: '06:15', grup: k[0].g, elle: true, geldi: true }; otomatikYoklamaDB[t][k[1].ad] = { saat: '06:15', grup: k[1].g, elle: true, geldi: false };
      localStorage.setItem(kmDersSlotAnahtar(), JSON.stringify({ id, grup: 'minikler', bas: '06:10', bit: '07:00', tarih: t, katilimcilar: k.slice(0, 4) })); ksAc('yoklama');
    }, { k, id: ids[0] });
    await p.waitForSelector('.ks-duz-btn', { timeout: 15000 }); await sig('yoklama');
    // ---- düzenle: ikisini seç → taşı
    await p.click('.ks-duz-btn'); await p.waitForFunction((id) => !!ksSlotTam(id), ids[1]);
    const sat = (i) => p.locator('.ks-sec-sat').filter({ has: p.locator('b', { hasText: k[i].ad }) }).first();
    esit(await p.locator('.ks-sec-sat').count(), 5, '4 kayıtlı + 1 ders dışı');
    dogrula(/Bu derse kayıtlı değil/.test(await sat(4).textContent()), 'ders dışı etiketi');
    await sat(0).click(); await sat(1).click(); await sig('düzenle');
    if (process.env.EKRAN) await p.screenshot({ path: process.env.EKRAN + '/duzen.png' });
    await p.locator('.ks-duz-alt button', { hasText: 'Başka derse taşı · 2' }).click(); await sig('ders seçimi');
    if (process.env.EKRAN) await p.screenshot({ path: process.env.EKRAN + '/hedef.png' });
    await p.locator('.ks-hedef', { hasText: '06:20' }).click();
    dogrula(/06:20/.test(await p.textContent('#onay-mesaj')) && !/Kontenjan aşılır/.test(await p.textContent('#onay-mesaj')), 'taşıma sorusu');
    await p.click('#onay-evet-btn'); await p.waitForSelector('.ks-geri'); await bekle();
    esit((await uye(ids[0])).length, 2, 'eski derste 2 kaldı'); esit((await uye(ids[1])).join(), [k[0].ad, k[1].ad].sort().join(), 'yeni derste 2');
    const d1 = await p.evaluate((k) => ({ l: _kmListe.map((x) => x.ad), y0: (otomatikYoklamaDB[bugunISO()][k[0].ad] || {}).geldi, y1: otomatikYoklamaDB[bugunISO()][k[1].ad] || null }), k);
    dogrula(d1.l.includes(k[0].ad) && d1.y0 === true, 'bugün gelen listede kalır'); dogrula(!d1.l.includes(k[1].ad) && d1.y1 === null, 'gelmeyen, bu dersin devamsızı sayılmaz');
    // ---- geri al
    await p.locator('.ks-geri button').click(); await p.waitForFunction(() => !_ks.geri && !_ks.duzen.is, null, { timeout: 15000 });
    esit((await uye(ids[0])).length, 4, 'geri al: 4'); esit((await uye(ids[1])).length, 0, 'geri al: 0');
    esit(await p.evaluate((k) => _kmListe.some((x) => x.ad === k[1].ad) && otomatikYoklamaDB[bugunISO()][k[1].ad].geldi === false, k), true, 'geri al: liste ve yoklama döndü');
    // ---- ders dışı geleni kaydet, birini kalıcı çıkar
    await sat(4).click(); await p.locator('.ks-duz-alt button', { hasText: 'Bu derse kaydet · 1' }).click(); await p.waitForSelector('.ks-geri'); await bekle();
    dogrula((await uye(ids[0])).includes(k[4].ad), 'bu derse kaydedildi');
    await sat(2).click(); await p.locator('.ks-duz-alt .cikar').click();
    await p.click('#onay-evet-btn'); await p.waitForFunction(() => /çıkarıldı/.test((_ks.geri || {}).yazi || '') && !_ks.duzen.is, null, { timeout: 15000 });
    dogrula(!(await uye(ids[0])).includes(k[2].ad), 'kalıcı çıktı');
    await p.locator('.ks-duz-alt button', { hasText: 'Bitti' }).click(); await p.waitForSelector('#ks-ara');
    // ---- 🗑 üç seçenek; yalnız bugün → program aynı
    const cop = async (i) => { await p.locator('#ks-ekran .ks-sat').filter({ has: p.locator('b', { hasText: k[i].ad }) }).first().locator('.ks-cik').click(); await p.waitForSelector('#onay-modal .ks-secenek'); };
    await cop(3); esit(await p.locator('.ks-secenek').count(), 3, 'üç seçenek');
    if (process.env.EKRAN) await p.screenshot({ path: process.env.EKRAN + '/cop.png' });
    await p.locator('.ks-secenek', { hasText: 'Yalnız bugün' }).click(); await p.waitForTimeout(300);
    esit(await p.evaluate((a) => _kmListe.some((x) => x.ad === a), k[3].ad), false, 'bugünden çıktı'); dogrula((await uye(ids[0])).includes(k[3].ad), 'programda duruyor');
    await cop(1); await p.locator('.ks-secenek', { hasText: 'kalıcı çıkar' }).click(); await p.waitForFunction(() => /her hafta/.test(document.getElementById('onay-mesaj').textContent)); await p.click('#onay-evet-btn'); await p.waitForSelector('.ks-geri'); await bekle();
    dogrula(!(await uye(ids[0])).includes(k[1].ad), '🗑 kalıcı');
    // ---- bağlantı koparsa: hiçbir şey kaybolmaz
    await p.route('**/katilimci**', (r) => r.abort()); await sat(0).click(); await p.locator('.ks-duz-alt .cikar').click(); await p.click('#onay-evet-btn'); await p.waitForTimeout(500); await bekle(); await p.unroute('**/katilimci**');
    dogrula((await uye(ids[0])).includes(k[0].ad) && await p.evaluate((a) => _kmListe.some((x) => x.ad === a), k[0].ad), 'kopukken değişmez');
    await p.setViewportSize({ width: 1280, height: 800 }); await p.evaluate(() => ksCiz()); await sig('1280');
    if (process.env.EKRAN) await p.screenshot({ path: process.env.EKRAN + '/genis.png' });
    const h = hatalar.filter((x) => !/Failed to load|ERR_FAILED|net::/.test(String(x))); dogrula(!h.length, 'konsol: ' + h.join(' | '));
  } finally {
    if (yedek) await p.evaluate((y) => { _kmListe = JSON.parse(y.liste); _kmListeKaydet(); otomatikYoklamaDB[bugunISO()] = JSON.parse(y.yok); otomatikYoklamaKaydet(); y.slot === null ? localStorage.removeItem(kmDersSlotAnahtar()) : localStorage.setItem(kmDersSlotAnahtar(), y.slot); bekleyenGonderim = true; bulutaGonderKontrol(); ksKapat(); }, yedek).catch(() => {});
    await p.waitForTimeout(1500);
    for (const id of ids) if (id) await J('/api/antrenman-programi/' + id, 'DELETE');
    await ctx.close();
  }
}
