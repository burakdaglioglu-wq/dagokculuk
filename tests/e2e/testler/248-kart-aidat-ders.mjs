// 🪪 Sporcu kartı (v600, kullanıcı: "sporcuların içine girdiğimde aidat kısmına hızlı ulaşabileyim, aşağı inene kadar canım çıkıyor;
// her sporcu kartına girdiğimde düzenle deyince onları derslere de atayabileyim").
// Kontroller: aidat bölümü özetin hemen altında (geliş / skordan önce), atlama menüsünde 2. sırada; ✏️ Düzenle › 📅 Dersleri: dokun → ekle (POST), tekrar dokun → çıkar (DELETE).
// Ders API'si sahte yanıtla (gerçek programa dokunmaz).
import { sayfaAc, uygulamaAc, yoneticiAc, dogrula, esit } from '../yardimci.mjs';
export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 900 });
  let yedek = null;
  try {
    await uygulamaAc(p); await yoneticiAc(p); await p.waitForTimeout(400);
    yedek = await p.evaluate(() => {
      const y = JSON.stringify(_programSlotlar || []); const g = ['buyukler', 'yildizlar', 'kucukler', 'minikler'].find((x) => Object.keys(turnuvaDB[x] || {}).some((ad) => !turnuvaDB[x][ad].pasif)); const ad = Object.keys(turnuvaDB[g]).find((a) => !turnuvaDB[g][a].pasif);
      window.__istek = []; const f = window.fetch;
      window.fetch = (u, o) => { u = String(u); if (u.indexOf('/api/antrenman-programi') === 0) { window.__istek.push(((o && o.method) || 'GET') + ' ' + u.split('?')[0]); const body = u === '/api/antrenman-programi' && !(o && o.method) ? { slots: [{ id: 9901, gunler: [2], baslangicSaat: '17:00', bitisSaat: '18:00', grup: 'Test A', katilimcilar: [] }, { id: 9902, gunler: [6], baslangicSaat: '11:00', bitisSaat: '12:00', grup: 'Test B', kapasite: 10, katilimcilar: [{ grup: 'x', ad: 'y' }] }] } : { applied: true, ok: true }; return Promise.resolve(new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } })); } return f(u, o); };
      _programSlotlar = []; window.__eskiF = f; return { y, g, ad };
    });
    await p.evaluate((y) => sporcuProfilAc(y.g + '|' + y.ad), yedek); await p.waitForSelector('#yn-kart-ic', { timeout: 15000 });
    // aidat yukarıda
    const sira = await p.evaluate(() => { const a = document.getElementById('yn-b-aidat'), g = document.getElementById('yn-b-gelis') || document.querySelector('#yn-kart-ic .yn-gelis, #yn-kart-ic [id^="yn-b-gel"]'), o = document.getElementById('yn-b-ozet'); return { aOnceG: !!(a && g && (a.compareDocumentPosition(g) & Node.DOCUMENT_POSITION_FOLLOWING)), oOnceA: !!(o && a && (o.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING)), nav: [...document.querySelectorAll('.yn-p-atla button')].map((b) => b.textContent.trim()).slice(0, 2).join('|') }; });
    dogrula(sira.oOnceA && sira.aOnceG, 'aidat özetten sonra, gelişten önce: ' + JSON.stringify(sira)); dogrula(/Aidat/.test(sira.nav.split('|')[1]), 'menüde Aidat 2. sırada: ' + sira.nav);
    await p.screenshot({ path: 'tests/e2e/_cikti/248-1-kart.png' });
    // ✏️ Düzenle › 📅 Dersleri
    await p.click('#yn-kart-ic [aria-label="Düzenle"]'); await p.waitForSelector('#yn-b-ders .yn-ders', { timeout: 8000 });
    esit(await p.locator('#yn-b-ders .yn-ders').count(), 2, '2 ders listelendi');
    await p.locator('#yn-b-ders .yn-ders').first().click(); await p.waitForSelector('#yn-b-ders .yn-ders.on', { timeout: 5000 });
    dogrula(await p.evaluate(() => window.__istek.some((x) => /^POST .*\/9901\/katilimci$/.test(x))), 'ekleme isteği: ' + await p.evaluate(() => window.__istek.join()));
    await p.screenshot({ path: 'tests/e2e/_cikti/248-2-dersler.png' });
    await p.locator('#yn-b-ders .yn-ders.on').click(); await p.waitForFunction(() => !document.querySelector('#yn-b-ders .yn-ders.on'), null, { timeout: 5000 });
    dogrula(await p.evaluate(() => window.__istek.some((x) => /^DELETE .*\/9901\/katilimci$/.test(x))), 'çıkarma isteği');
    esit(await p.evaluate(() => !!document.querySelector('#yn-kart-ic [aria-label="Düzenle"]') || !!document.querySelector('#yn-b-bilgi')), true, 'düzenleme ekranı açık kaldı');
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log('aidat yukarıda, menüde 2.; düzenle › dersler: ekle + çıkar');
  } finally {
    if (yedek) await p.evaluate((y) => { try { window.fetch = window.__eskiF || window.fetch; _programSlotlar = JSON.parse(y.y); ynKartKapat(); } catch (e) { } }, yedek);
    await ctx.close();
  }
}
