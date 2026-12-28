// v657 (kullanıcı: "antrenörlerin şifrelerini bilmiyorum; yönetici kısmında eğitmenin içine girdiğimde bunu da halledebilmeliyiz"):
// eğitmen profilinde hesap aç → geçici şifre → o şifreyle giriş → yenisini ver (eskisi ölür) → girişi kapat/aç; şifre istenirse aynı yerde yazılır.
import { sayfaAc, uygulamaAc, yoneticiAc, dogrula, esit, api, benzersiz } from '../yardimci.mjs';
export default async function ({ log }) {
  const ad = benzersiz('Gir') + ' ışıtan', id = 'psn_e2e_g' + ad.slice(0, 8);
  await api('/api/personnel', { method: 'POST', body: JSON.stringify({ id, ad }) });
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 390, yukseklik: 844 });
  const hesap = async () => (await api('/api/giris/yonetim')).d.kullanicilar.find((x) => x.ad === ad);
  const gir = async (kid, pin) => (await api('/api/giris/giris', { method: 'POST', body: JSON.stringify({ kullaniciId: kid, pin }) }, true)).s;
  const K = '#ps-giris', dug = (t) => p.locator(K + ' button', { hasText: t }), ekran = (n) => process.env.E2E_EKRAN && p.locator(K).screenshot({ path: process.env.E2E_EKRAN + n + '.png' });
  try {
    await uygulamaAc(p); await yoneticiAc(p, 'egitmenler');
    await p.waitForFunction((x) => typeof psGirAc === 'function' && psBul(x), id, { timeout: 15000 });
    await p.evaluate((x) => psGirAc(x), id); await dug('Hesap aç').waitFor(); await ekran('-yok');
    await dug('Hesap aç').click(); await p.waitForSelector('.ps-gir-yeni .buyuk'); await p.waitForSelector(K + ' dl'); await ekran('-yeni');
    const pin1 = await p.locator('.ps-gir-yeni .buyuk').innerText(); dogrula(/^\d{6}$/.test(pin1), 'şifre 6 rakam değil');
    const k = await hesap(); dogrula(k && k.rol === 'egitmen' && k.aktif, 'hesap açılmadı'); esit(await gir(k.id, pin1), 200, 'geçici şifreyle giriş');
    await dug('WhatsApp').click(); const u = decodeURIComponent((await p.evaluate(() => (window.__acilan || []).slice(-1)[0])) || ''); dogrula(u.includes('api.whatsapp.com/send') && u.includes(pin1) && u.includes(ad), 'WhatsApp iletisi: ' + u);
    // kapatıp açınca şifre görünmez
    await p.evaluate(() => psProfilKapat()); await p.evaluate((x) => psGirAc(x), id); await dug('Yeni şifre ver').waitFor(); esit(await p.locator('.ps-gir-yeni').count(), 0, 'şifre bir kez görünmeli'); await ekran('-var');
    // şifre sorulursa aynı yerde, iş kaldığı yerden sürer
    let kes = true; await p.route('**/api/giris/yonetim/kullanici/*', (r) => kes ? (kes = false, r.fulfill({ status: 403, contentType: 'application/json', body: '{"error":"yetki-tazele"}' })) : r.continue());
    await p.route('**/api/giris/dogrula', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }));
    await dug('Yeni şifre ver').click(); await p.click('#onay-evet-btn'); await p.fill('#ps-gir-pin', '123'); await ekran('-pin'); await dug('Devam').click();
    await p.waitForSelector('.ps-gir-yeni .buyuk'); const pin2 = await p.locator('.ps-gir-yeni .buyuk').innerText();
    dogrula(await gir(k.id, pin1) !== 200, 'eski şifre hâlâ çalışıyor'); esit(await gir(k.id, pin2), 200, 'yeni şifreyle giriş');
    await dug('Girişini kapat').click(); await p.click('#onay-evet-btn'); await dug('Girişini aç').waitFor(); dogrula(!(await hesap()).aktif, 'kapanmadı');
    await dug('Girişini aç').click(); await dug('Yeni şifre ver').waitFor(); dogrula((await hesap()).aktif, 'açılmadı');
    dogrula(await p.evaluate(() => document.getElementById('ps-profil').scrollWidth <= innerWidth + 1), 'telefonda yana taşıyor');
    esit(hatalar.length, 0, hatalar.join(' | ')); log('hesap aç → gir → yeni şifre → kapat → aç');
  } finally {
    await p.evaluate((x) => { personelDB = personelDB.filter((y) => y.id !== x); personeliKaydet(); }, id).catch(() => {});
    await ctx.close(); await api('/api/personnel/' + id, { method: 'DELETE' });
    const k = await hesap().catch(() => null); if (k) await api('/api/giris/yonetim/kullanici/' + k.id, { method: 'PUT', body: JSON.stringify({ aktif: false }) });
  }
}
