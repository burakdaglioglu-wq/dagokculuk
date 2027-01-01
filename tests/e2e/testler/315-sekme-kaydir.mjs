// 👉 Sekmeli bütün ekranlarda parmakla kaydırma (v686, dagsk-kaydir.js). Her ekranda gerçek dokunuşla: sola → sonraki, sağa → önceki.
// Ayrıca: açık pencere arkadaki sekmeyi çevirmez, kaydedilmemiş not ve skor girişi korunur, eğitmen Milo'da gizli Aidat'a kaydıramaz.
import { sayfaAc, uygulamaAc, yoneticiAc, karisikSinifArac, dogrula, esit, miloOturumAl, api, B } from '../yardimci.mjs';
export default async function ({ log }) {
  const gecen = [], hepsi = [];
  const kur = async (ctx, p) => {
    const c = await ctx.newCDPSession(p); await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 2 });
    const kay = async (x, y, dx) => { const n = (t, q) => c.send('Input.dispatchTouchEvent', { type: t, touchPoints: q }); await n('touchStart', [{ x, y }]); for (let i = 1; i <= 6; i++) await n('touchMove', [{ x: x + dx * i / 6, y }]); await n('touchEnd', []); await p.waitForTimeout(450); };
    const hal = (sec) => p.evaluate((s) => { const r = [...document.querySelectorAll(s)].find((e) => e.getClientRects().length); if (!r) return null; const l = [...r.querySelectorAll('button')].filter((b) => b.getClientRects().length && !b.matches(KY_ANA_DISI)); if (r.matches(KY_ANA)) l.sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left); return { i: l.findIndex((b) => b.matches('.on,.aktif,[aria-selected="true"],[aria-pressed="true"],[aria-current="page"]')), n: l.length, ad: l.map((b) => b.textContent.trim().slice(0, 14)) }; }, sec);
    // satırın altında, kendi hareketi olmayan bir nokta (±16: tarayıcı dokunuşu yakındaki düğmeye yapıştırır)
    const nokta = (sec, x) => p.evaluate(([s, x]) => { const r = [...document.querySelectorAll(s)].find((e) => e.getClientRects().length), b = r.getBoundingClientRect(), alt = b.top > innerHeight * .7; for (let y = alt ? innerHeight * .45 : Math.max(0, b.bottom) + 14; y > 60 && y < innerHeight - 12; y += 9) { let t = false; for (const d of [-16, 0, 16]) { const e = document.elementFromPoint(x, y + d); if (!e || e.closest(KY_YASAK)) { t = true; continue; } for (let q = e; q && q !== document.body; q = q.parentElement) if (q.scrollWidth > q.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(q).overflowX)) t = true; } if (!t) return y; } return 0; }, [sec, x]);
    const dene = async (sec, ad) => {
      await p.waitForFunction((s) => [...document.querySelectorAll(s)].some((e) => e.getClientRects().length), sec, { timeout: 15000 }).catch(() => { throw new Error(ad + ': sekme satırı yok'); });
      await p.waitForTimeout(500); let h = await hal(sec); dogrula(h.i >= 0 && h.n > 1, ad + ' etkin sekme okunamadı ' + JSON.stringify(h));
      const yon = h.i < h.n - 1 ? 1 : -1, git = async (y) => { const x = y > 0 ? 320 : 70, yy = await nokta(sec, x); dogrula(yy > 0, ad + ' kaydıracak yer yok'); await kay(x, yy, y > 0 ? -240 : 240); return hal(sec); };
      let a = await git(yon); dogrula(a && a.i === h.i + yon, ad + ' ileri: ' + JSON.stringify([h, a])); a = await git(-yon); dogrula(a && a.i === h.i, ad + ' geri: ' + JSON.stringify([h, a])); gecen.push(ad);
    };
    return { kay, hal, dene };
  };
  // ---- DAĞ yönetici
  { const { ctx, p, hatalar } = await sayfaAc({ genislik: 390, yukseklik: 844 }); hepsi.push(hatalar);
    try {
      await uygulamaAc(p); await yoneticiAc(p, 'panel'); const { kay, hal, dene } = await kur(ctx, p);
      await dene('#yon-bottom-nav', 'yönetici alt çubuk');
      await p.evaluate(() => yoneticiSekme('guvenlik')); await p.waitForTimeout(1200); await kay(320, 420, -240); esit(await p.evaluate(() => yoneticiSekmeAktif), 'guvenlik', 'Menü ekranı kaymamalı');
      for (const [s, sec] of [['yoklama', '.yy-sekme'], ['gunluk', '.dg-sek'], ['kisiler', '.ps-sekmeler,.ky-sekmeler']]) { await p.evaluate((x) => yoneticiSekme(x), s); await dene(sec, s); }
      // açık pencere arkadaki sekmeyi çevirmez; kaydedilmemiş not korunur
      await p.evaluate(() => yoneticiSekme('yoklama')); await p.waitForTimeout(800); const o = (await hal('.yy-sekme')).i;
      await p.evaluate(() => { const e = document.createElement('div'); e.id = 'zz-pen'; e.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#222'; document.body.appendChild(e); }); await kay(320, 420, -240); esit((await hal('.yy-sekme')).i, o, 'pencere arkası');
      await p.evaluate(() => { document.getElementById('zz-pen').remove(); const t = document.createElement('textarea'); t.id = 'zz-not'; t.textContent = ''; document.getElementById('yonetici-liste').appendChild(t); t.value = 'yarım not'; }); await kay(320, 420, -240); esit((await hal('.yy-sekme')).i, o, 'yarım not');
      await p.evaluate(() => { _aidatKilitAcikMi = true; _aidatSon = Date.now(); yoneticiSekme('aidat'); }); await p.waitForTimeout(600); await p.locator('.sirket-bant').click(); await dene('#isl-kok .iml', 'şirket yönetimi');
    } finally { await ctx.close(); } }
  // ---- DAĞ sporcu + Karışık Sınıf
  { const { ctx, p, hatalar } = await sayfaAc({ genislik: 390, yukseklik: 844 }); hepsi.push(hatalar);
    try {
      await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar'); const { kay, hal, dene } = await kur(ctx, p);
      await p.evaluate(() => kmOyunSeciciAc()); await dene('.kmsc-sek', 'oyun seçimi'); await p.evaluate(() => { kmOyunSeciciKapat(); });
      for (const [a, sec] of [['fitness', '.km-fit-sekmeler'], ['yoklamaanaliz', '.ya-sekmeler'], ['kocluk', '.kc-sekmeler']]) { await p.evaluate((x) => kmAracSec(x), a); await dene(sec, a); }
      await ctx.close(); } finally { await ctx.close().catch(() => {}); } }
  // ---- DAĞ sporcu
  { const a = (await api('/api/athletes')).d.athletes.find((x) => x.ad === 'YoklamaTest'), { ctx, p, hatalar } = await sayfaAc({ girisli: false, genislik: 390, yukseklik: 844 }); hepsi.push(hatalar);
    try {
      await p.route('**/api/**', (r) => (r.request().method() === 'GET' ? r.continue() : r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"applied":true}' })));
      await p.goto(B + '/app.html?sg=YoklamaTest&sk=' + encodeURIComponent(a.kod || a.dogumYili)); await p.waitForFunction(() => loggedInSporcu === 'YoklamaTest', null, { timeout: 40000 }); await p.evaluate(() => { try { kurulumRehberiKapat(); } catch (e) {} sekmeAc('ana'); }); await p.waitForTimeout(900); const { kay, hal, dene } = await kur(ctx, p);
      await dene('#alt-bar', 'sporcu alt çubuk'); await p.evaluate(() => sekmeAc('liderlik')); await dene('.sy-sira', 'sporcu sıralama');
      await p.evaluate(() => sekmeAc('skor')); await p.waitForTimeout(400); await p.evaluate(() => { document.getElementById('skor-liste-gorunumu').style.display = 'none'; }); const i0 = (await hal('#alt-bar')).i; await kay(320, 500, 0); await p.evaluate(() => { const e = document.getElementById('icerik-skor'); e.style.minHeight = '800px'; }); await kay(320, 500, -240); esit((await hal('#alt-bar')).i, i0, 'skor girerken');
    } finally { await ctx.close(); } }
  // ---- Milo
  { const tok = await miloOturumAl(), { ctx, p, hatalar } = await sayfaAc({ girisli: false, genislik: 390, yukseklik: 844 }); hepsi.push(hatalar);
    try {
      await ctx.addInitScript((x) => { try { localStorage.setItem('milo_oturum', x); localStorage.setItem('milo_kagit_aktarim_2026_10', '1'); } catch (e) {} }, tok);
      await p.goto(B + '/milo/'); await p.waitForFunction(() => typeof miloUygulamayaGir === 'function' && typeof mptAc === 'function', null, { timeout: 30000 }); await p.evaluate(() => miloAntrenorGirisAc()); await p.waitForFunction(() => miloOturum && miloUyeler.length, null, { timeout: 20000 }); await p.waitForTimeout(900);
      const { kay, dene } = await kur(ctx, p); const rol = (r) => p.evaluate((x) => { miloOturum.rol = x; miloSekme('genel'); }, r); await rol('egitmen'); await dene('#yon-bottom-nav', 'Milo alt çubuk'); await rol('yonetici');
      for (const [s, sec] of [['gunluk', '.mg-sekmeler'], ['ders', '#milo-ders-sek']]) { await p.evaluate((x) => miloSekme(x), s); await dene(sec, 'Milo ' + s); }
      await p.evaluate(() => mptAc()); await dene('.mpt-sek', 'Milo paket takibi'); await p.evaluate(() => mpkKapat());
      // eğitmende Para çubukta yok: Üyeler'den sola → Yoklama
      await p.evaluate(() => { miloOturum.rol = 'egitmen'; miloSekme('uyeler'); }); await p.waitForTimeout(700); await kay(320, 560, -240); dogrula((await p.evaluate(() => miloAktifSekme)) !== 'aidat', 'gizli Aidat açıldı');
    } finally { await ctx.close(); } }
  esit(hepsi.flat().length, 0, 'sayfa hatası: ' + hepsi.flat().join(' | ')); log(gecen.length + ' ekran: ' + gecen.join(', '));
}
