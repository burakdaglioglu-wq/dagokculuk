// 🔐 Güvenlik ekranı (v682, kullanıcı: "üst üste de binmiş, daha modern yap"): hiçbir yazı satırından taşmaz, adlar görünür,
// kişi ekle → PIN yenile → erişim kapat / aç gerçek sunucuyla çalışır; tırnaklı ad ekranı bozmaz.
import { sayfaAc, uygulamaAc, yoneticiAc, dogrula, esit, benzersiz, yataydaTasmaYok, api, B } from '../yardimci.mjs';
export default async function ({ log }) {
  const AD = benzersiz('E2E "O\'Guv" '); let id = null;
  try {
    const { ctx, p, hatalar } = await sayfaAc({ genislik: 390, yukseklik: 844 });
    try {
      await uygulamaAc(p); await yoneticiAc(p, 'guvenlik'); await p.waitForSelector('.guv-kisi');
      const bak = async (w) => { const o = await p.evaluate(() => { const g = document.querySelector('.guv').getBoundingClientRect(), e = []; const gor = (x) => { const d = x.parentElement.closest('details:not([open])'); return !d || (x.closest('summary') && x.closest('summary').parentElement === d); }; document.querySelectorAll('.guv .guv-y b, .guv h3, .guv .guv-b, .guv small, .guv time').forEach((x) => { const r = x.getBoundingClientRect(); if (!r.width || !gor(x)) return; const q = x.closest('.guv-s, summary, .guv-ac, .guv-k').getBoundingClientRect(); if (r.top < q.top - 1 || r.bottom > q.bottom + 1 || r.left < g.left - 1 || r.right > g.right + 1) e.push(x.textContent.slice(0, 30)); }); document.querySelectorAll('.guv-s, .guv summary').forEach((x) => { if (!gor(x)) return; const k = [...x.children].map((c) => c.getBoundingClientRect()).filter((r) => r.width); for (let i = 1; i < k.length; i++) if (k[i].left < k[i - 1].right - 1) e.push('çakışma ' + x.textContent.slice(0, 30)); }); return { e, h: Math.max(...[...document.querySelectorAll('.guv h3')].map((x) => parseFloat(getComputedStyle(x).fontSize))), lig: [...document.querySelectorAll('button')].some((b) => /Yıldızlar/.test(b.textContent) && b.closest('#yonetici-modal') && b.offsetParent) }; }); esit(o.e.join(' | '), '', w + ' taşan / çakışan'); dogrula(o.h <= 20 && !o.lig, w + ' başlık ya da grup düğmeleri ' + JSON.stringify(o)); dogrula(await yataydaTasmaYok(p), w + ' yatay taşma'); if (process.env.E2E_EKRAN) await p.screenshot({ path: process.env.E2E_EKRAN + '-guv-' + w + '.png' }); };
      await bak(390);
      await p.locator('.guv-ekle > summary').click(); await p.fill('#gv-yeni-ad', AD); await p.fill('#gv-yeni-pin', '739164'); await p.locator('.guv-ekle .guv-b.ana').click();
      const s = p.locator('.guv-kisi', { hasText: AD }); await s.waitFor(); id = (await api('/api/giris/durum')).d.kullanicilar.find((k) => k.ad === AD).id;
      await s.locator('summary').click(); if (process.env.E2E_EKRAN) { await s.scrollIntoViewIfNeeded(); await p.screenshot({ path: process.env.E2E_EKRAN + '-guv-kisi.png' }); }
      await s.locator('input').fill('846271'); await s.locator('.guv-b.ana').click(); await p.waitForFunction(() => !document.querySelector('.guv-kisi[open]'));
      const gir = (pin) => fetch(B + '/api/giris/giris', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kullaniciId: id, pin }) }).then((r) => r.status); esit(await gir('846271'), 200, 'yeni PIN');
      await s.locator('summary').click(); await s.locator('.guv-b.tehlike').click(); await p.waitForFunction((a) => [...document.querySelectorAll('.guv-kisi.pasif')].some((x) => x.textContent.includes(a)), AD); esit(await gir('846271'), 401, 'erişim kapalı');
      await p.locator('.guv-cok > summary', { hasText: 'Erişimi kapalı' }).click(); await s.locator('summary').click(); await s.locator('.guv-b.ana').click(); await p.waitForFunction((a) => [...document.querySelectorAll('.guv-kisi:not(.pasif)')].some((x) => x.textContent.includes(a)), AD);
      for (const [w, h] of [[360, 740], [820, 1180], [1366, 860]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(300); await bak(w); }
      esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    } finally { await ctx.close(); }
    log('390/360/820/1366, kişi ekle, PIN yenile, erişim kapat/aç');
  } finally { if (id) await api('/api/giris/yonetim/kullanici/' + id, { method: 'PUT', body: JSON.stringify({ aktif: false }) }).catch(() => {}); }
}
