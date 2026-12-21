// 🔑 Geçici PIN (v602, kullanıcı: "antrenör girişlerini açalım" → "ben açayım, geçici PIN"): yöneticinin açtığı hesap ilk girişte PIN değiştirmeli.
// Kontroller (yerel sunucu): yönetici hesap açar → girişte pinDegistir: true → /ben de söyler → kişi kendi PIN'ini belirleyince işaret kalkar;
// yönetici PIN sıfırlarsa yine geçici olur; tarayıcıda girişten sonra "Geçici PIN ile girdin" penceresi açılır. Test hesabı sonunda kapatılır.
import { B, api, sayfaAc, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const ad = 'ZZ Geçici Test ' + Date.now().toString(36).slice(-4), pin1 = '482915', pin2 = '739164', pin3 = '615283';
  const giris = (id, pin) => fetch(B + '/api/giris/giris', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kullaniciId: id, pin }) }).then(async (r) => ({ s: r.status, d: await r.json() }));
  const ile = (tok, yol, govde) => fetch(B + '/api/giris' + yol, govde ? { method: 'POST', headers: { 'content-type': 'application/json', 'X-Dagsk-Oturum': tok }, body: JSON.stringify(govde) } : { headers: { 'X-Dagsk-Oturum': tok } }).then(async (r) => ({ s: r.status, d: await r.json() }));
  let id = null;
  try {
    const e = await api('/api/giris/yonetim/kullanici', { method: 'POST', body: JSON.stringify({ ad, rol: 'egitmen', pin: pin1 }) }); dogrula(e.s === 200, 'hesap açıldı: ' + JSON.stringify(e.d));
    id = ((await api('/api/giris/yonetim')).d.kullanicilar.find((k) => k.ad === ad) || {}).id; dogrula(id > 0, 'hesap listede');
    let g = await giris(id, pin1); esit(g.s, 200, 'geçici PIN ile giriş'); esit(g.d.pinDegistir, true, 'girişte pinDegistir');
    esit((await ile(g.d.token, '/ben')).d.pinDegistir, true, '/ben de söylüyor');
    const d = await ile(g.d.token, '/pin-degistir', { mevcutPin: pin1, yeniPin: pin2 }); esit(d.s, 200, 'PIN değişti');
    g = await giris(id, pin2); esit(g.d.pinDegistir, false, 'yeni PIN ile işaret kalktı');
    // yönetici sıfırlar → yine geçici
    const s = await api('/api/giris/yonetim/kullanici/' + id, { method: 'PUT', body: JSON.stringify({ pin: pin3 }) }); dogrula(s.s === 200, 'yönetici sıfırladı: ' + JSON.stringify(s.d));
    g = await giris(id, pin3); esit(g.d.pinDegistir, true, 'sıfırlanan PIN geçici');
    // tarayıcı: geçici PIN ile girişten sonra pencere
    const { ctx, p } = await sayfaAc({ girisli: false, genislik: 1280, yukseklik: 800 });
    try {
      await p.goto(B + '/app.html'); await p.waitForFunction(() => typeof pinBelirleAc === 'function', null, { timeout: 30000 });
      await p.evaluate((t) => { oturumKaydet(t, false); pinBelirleAc('615283'); }, g.d);
      await p.waitForSelector('#hs-gecici', { timeout: 5000 }); esit(await p.locator('#hs-mevcut').isVisible(), false, 'mevcut PIN hazır (gizli)');
      await p.screenshot({ path: 'tests/e2e/_cikti/250-pencere.png' });
    } finally { await ctx.close(); }
    log('hesap aç → pinDegistir → kendi PIN → kalkar; sıfırla → yine geçici; pencere');
  } finally {
    if (id) await api('/api/giris/yonetim/kullanici/' + id, { method: 'PUT', body: JSON.stringify({ aktif: false }) }).catch(() => {});
  }
}
