// Milo v498 (2026-12-01) "Yoklama dönemi": kullanıcı — "Miraç'ın ilk dersi 7.04.2026, uygulama o günden beri yoklama istiyor; ben bir aydır
// kullanıyorum. Hangi tarihten itibaren diye sor; ara verip dönen eski öğrenci için bugünden itibaren." Kontroller:
// (1) Defter'de kulüp takip başlangıcı kartı → "Geçen ayın başı" seç → meta'ya yazılır; (2) ilk dersi Nisan olan öğrenci 2 ay önceki
// çizelgede satır olarak çıkmaz (geçmiş istenmez), geçen ay çıkar; (3) öğrenci defteri: Başlangıcı değiştir → bugün → dün "once";
// (4) ⏸ Ara verdi → günün yoklama listesinde (maSlotUyeler) yok, ▶ Döndü → var; (5) pasiften dönüş sorusu; (6) onayIste artık var; telefon taşması yok.
import { miloOturumAl, miloApi, sayfaAc, B, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const tok = await miloOturumAl();
  const { ctx, p, hatalar } = await sayfaAc({ girisli: false, genislik: 1280, yukseklik: 900 });
  await ctx.addInitScript((t) => { localStorage.setItem('milo_oturum', t); }, tok);
  const GR = 'TestDonemGrup', UYE = 'TEST DONEM ' + (Date.now() % 1000);
  const yedek = (await miloApi('/meta/yoklama_donem')).d.value;
  const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const ayBas = (o) => { let d = new Date(); d.setHours(12); d.setDate(1); d.setMonth(d.getMonth() + o); return iso(d); };
  const bugun = iso(new Date()), dun = iso(new Date(Date.now() - 864e5));
  const pencereSec = async (cipYazi) => { await p.waitForSelector('#mdn-pencere'); if (cipYazi) await p.locator('#mdn-pencere .mdn-cip', { hasText: cipYazi }).first().click(); await p.locator('#mdn-evet').click(); await p.waitForSelector('#mdn-pencere', { state: 'detached', timeout: 8000 }); await p.waitForTimeout(300); };
  const meta = async () => JSON.parse((await miloApi('/meta/yoklama_donem')).d.value || '{}');
  try {
    await miloApi('/meta/yoklama_donem', { method: 'PUT', body: JSON.stringify({ value: '{}' }) });
    await miloApi('/members', { method: 'POST', body: JSON.stringify({ grup: GR, ad: UYE, katilmaTarihi: '2026-04-07' }) });
    await p.goto(B + '/milo/'); await p.waitForFunction(() => typeof mdnKulupSor === 'function');
    await p.evaluate(() => miloUygulamayaGir()); await p.waitForTimeout(800);
    dogrula(await p.evaluate(() => typeof onayIste === 'function'), 'onayIste tanımlı değil');
    // 1) kulüp kartı
    await p.evaluate(() => { MD.yuklendi = false; miloSekme('defter'); }); await p.waitForSelector('.mdn-kart', { timeout: 15000 });
    await p.locator('.mdn-kart button').click(); await pencereSec('Geçen ayın başı');
    esit((await meta())._ayar.takipBas, ayBas(-1), 'kulüp takip başlangıcı yazılmadı');
    dogrula(await p.locator('.mdn-satir').count() === 1, 'kart takip satırına dönmedi');
    // 2) çizelge: 2 ay önce satır yok, geçen ay var
    const satirVar = async (o) => p.evaluate(([gr, ad, o]) => { MD.cz = null; mdCzDurum().grup = gr; MD.cz.ay = o; MD.ekran = 'cizelge'; mdCiz(); return mdCzUyeler().some((u) => u.ad === ad); }, [GR, UYE, o]);
    esit(await satirVar(-2), false, '2 ay önce (takip öncesi) öğrenci çizelgede bekleniyor');
    esit(await satirVar(-1), true, 'geçen ay (takip sonrası) öğrenci çizelgede yok');
    // 3) öğrenci defteri: başlangıcı bugüne çek
    await p.evaluate(([gr, ad]) => { MD.ekran = 'liste'; MD.secili = gr + '|' + ad; MD.ay = null; mdCiz(); }, [GR, UYE]);
    await p.waitForSelector('.mdn-bolum');
    await p.locator('.mdn-bolum button', { hasText: 'Başlangıcı değiştir' }).click(); await pencereSec('Bugün');
    esit((await meta())[UYE].bas, bugun, 'öğrenci başlangıcı yazılmadı');
    esit(await p.evaluate(([gr, ad, dun]) => { let u = mdUye(gr + '|' + ad); return mdBeklenir(u, dun); }, [GR, UYE, dun]), false, 'dün hâlâ bekleniyor');
    esit(await satirVar(-1), false, 'başlangıç bugün iken geçen ay çizelgede bekleniyor');
    // 4) ara verdi / döndü
    await p.evaluate(([gr, ad]) => { MD.ekran = 'liste'; MD.secili = gr + '|' + ad; mdCiz(); }, [GR, UYE]);
    await p.locator('.mdn-bolum button', { hasText: 'Ara verdi' }).click(); await p.fill('#mdn-not', 'tatil'); await pencereSec('Bugün');
    const m4 = await meta(); esit(m4[UYE].aralar.length, 1, 'ara yazılmadı'); esit(m4[UYE].aralar[0].not, 'tatil', 'ara notu yok');
    dogrula(await p.locator('.mdn-ara-uyari').count() === 1, 'ara uyarısı görünmüyor');
    const listede = async () => p.evaluate(([gr, ad]) => { let u = mdUye(gr + '|' + ad); return maSlotUyeler({ katilimcilar: [{ grup: gr, ad }] }, iso()).length; function iso() { return mdnBugun(); } }, [GR, UYE]);
    await p.evaluate(async () => { await maYukle(true); }); esit(await listede(), 0, 'ara veren öğrenci günün yoklama listesinde');
    await p.locator('.mdn-bolum button', { hasText: 'Döndü' }).click(); await pencereSec('Bugün');
    await p.evaluate(async () => { await maYukle(true); }); esit(await listede(), 1, 'dönen öğrenci listede yok');
    // 5) pasiften dönüş sorusu (varsayılan bugün) + kulüp ayarına dön
    await p.locator('.mdn-bolum .mdn-link', { hasText: 'kulüp ayarına dön' }).click(); await p.waitForTimeout(800);
    esit((await meta())[UYE].bas, undefined, 'kulüp ayarına dönmedi');
    await p.evaluate(([gr, ad]) => mdnDonusSor(mdUye(gr + '|' + ad)), [GR, UYE]); await pencereSec(null);
    esit((await meta())[UYE].bas, bugun, 'dönüş sorusu başlangıcı yazmadı');
    // 6) telefon: pencere taşmıyor
    await p.setViewportSize({ width: 375, height: 700 });
    await p.evaluate(([gr, ad]) => mdnBasSor(encodeURIComponent(gr + '|' + ad)), [GR, UYE]); await p.waitForSelector('#mdn-pencere');
    const tas = await p.evaluate(() => { let k = document.querySelector('.mdn-kutu').getBoundingClientRect(); return k.right <= window.innerWidth + 1 && k.left >= -1 && document.documentElement.scrollWidth <= window.innerWidth + 1; });
    dogrula(tas, 'pencere telefonda taşıyor'); await p.screenshot({ path: 'tests/e2e/_cikti/181-pencere-telefon.png' });
    await p.locator('#mdn-hayir').click();
    dogrula(!hatalar.length, 'sayfa hatası: ' + hatalar.join(' | '));
    log('takip başlangıcı, öğrenci başlangıcı, ara verdi/döndü, dönüş sorusu, telefon ✓');
  } finally {
    await miloApi('/members/' + encodeURIComponent(GR) + '/' + encodeURIComponent(UYE), { method: 'DELETE' }).catch(() => {});
    await miloApi('/meta/yoklama_donem', { method: 'PUT', body: JSON.stringify({ value: yedek || '{}' }) }).catch(() => {});
    await ctx.close();
  }
}
