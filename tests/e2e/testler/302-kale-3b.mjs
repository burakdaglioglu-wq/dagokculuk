// 🏰 Kale Savunması 3B + hedef seçme (2026-12-28, v659; kullanıcı: "Kale Savunması geliştir").
// Sahne kurulur (çocuk ve düşman sayısı durumla aynı), düşmana dokununca oklar ona gider, düşünce / görünmez olunca en öndekine döner;
// Kale Topu 3-2-1 sayar; tırmanan ork merdiveni, havadaki şey, tören, bölge değişimi, geri al, sade görünüm; 390 px taşmaz.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 });
  let yedek = null;
  try {
    await ctx.addInitScript(() => { window.__kl3 = 1; });
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => ({ ayar: localStorage.getItem('dag_km_oyun_ayar'), kale: localStorage.getItem('dag_km_kale_' + (_kmAktifKonum || 'varsayilan')) }));
    await p.evaluate(() => {
      localStorage.removeItem('dag_kale_2b'); localStorage.setItem('dag_km_kale_' + (_kmAktifKonum || 'varsayilan'), '{}'); localStorage.setItem('dag_km_oyun_ayar', JSON.stringify({ mod: 'standart', ozel: {}, sure: 'kisa' }));
      _kmOyunRosterCache.forEach((s) => { const sp = turnuvaDB[s.g] && turnuvaDB[s.g][s.ad]; if (sp) sp.devamModu = true; }); kmOyunTemaSec('kale');
    });
    await p.waitForSelector('#kale-svg.kale-3b', { state: 'attached', timeout: 40000 }); await p.waitForTimeout(1200);
    const K = 'dag_km_kale_', ic = () => p.evaluate(() => _kl3Ic());
    const oku = () => p.evaluate((a) => JSON.parse(localStorage.getItem(a + (_kmAktifKonum || 'varsayilan'))), K);
    const yaz = async (f) => { await p.evaluate(([a, f]) => { const k = a + (_kmAktifKonum || 'varsayilan'), st = JSON.parse(localStorage.getItem(k)); new Function('st', f)(st); localStorage.setItem(k, JSON.stringify(st)); kaleSahneKur(); }, [K, f]); await p.waitForTimeout(900); };
    const at = (oklar) => p.evaluate((oklar) => { for (let k = 0; k < _kmOyunRosterCache.length; k++) { const s = _kmOyunRosterCache[_kmOyunAktifIndex]; if (turnuvaDB[s.g] && turnuvaDB[s.g][s.ad]) break; _kmOyunAktifIndex = (_kmOyunAktifIndex + 1) % _kmOyunRosterCache.length; } _kmOyunSeriGirisleri = oklar.slice(); _kmOyunSeriKonumlari = []; kmOyunIlerlet(); }, oklar);
    const seri = async (oklar) => { await at(oklar); await p.waitForFunction(() => !_kmOyunKilit, null, { timeout: 20000 }); await p.waitForTimeout(1300); return oku(); };
    const G = (id, tip, x, can, ek) => `{ id: ${id}, tip: '${tip}', can: ${can}, max: ${can}, evre: 1, x: ${x}, y: ${tip === 'hayalet' ? 360 : 486}, vuran: []${ek || ''} }`;
    const tek = (l, ek) => `st.can = 3; st.mermi = null; st.donma = 0; st.sari = 0; st.hedef = null; st.atolye = {}; st.dusmanlar = [${l.join(',')}]; ${ek || ''}`;
    const dokun = async (id) => { const q = await p.evaluate((id) => { const e = document.getElementById('kale-d' + id).querySelector('.kale-bar3').getBoundingClientRect(); return { x: e.left + e.width / 2, y: e.bottom + 16 }; }, id); await p.mouse.click(q.x, q.y); await p.waitForTimeout(250); };
    const can = (st, id) => (st.dusmanlar.find((d) => d.id === id) || {}).can;

    // sahne = durum
    let st = await oku(), b = await ic();
    esit(b.cocuk, await p.evaluate(() => _kmOyunRosterCache.length), 'sahnedeki çocuk sayısı'); esit(b.dusman.join(), st.dusmanlar.map((d) => d.id).sort((x, y) => x - y).join(), 'sahnedeki düşmanlar = durum');
    esit(await p.evaluate(() => klS3.tipler.slice().sort().join() === Object.keys(kaleDusmanlar).sort().join()), true, 'her düşmanın 3B modeli olmalı');

    // 🎯 hedef: arkadakine dokun → oklar ona gider; yeniden dokun → kalkar
    await yaz(tek([G(901, 'goblin', 520, 200), G(902, 'golem', 760, 200)]));
    st = await seri(['5', '5', '5']); esit([can(st, 901), can(st, 902)].join(), '185,200', 'hedef yokken en öndeki vurulur');
    await dokun(902); esit((await oku()).hedef, 902, 'dokununca hedef olur'); esit((await ic()).hedef, 902, 'hedef halkası'); dogrula(/Golem/.test(await p.locator('.kale-hedef-cip').innerText()), 'hedef çipte yazmalı');
    st = await seri(['5', '5', '5']); esit([can(st, 901), can(st, 902)].join(), '185,185', 'oklar seçilen hedefe gitmeli');
    await dokun(902); esit((await oku()).hedef, null, 'yeniden dokununca hedef kalkar');
    // hedef düşünce kalan oklar en öndekine
    await yaz(tek([G(911, 'goblin', 600, 200), G(912, 'ork', 800, 5)], 'st.hedef = 912;')); st = await seri(['5', '5', '5']);
    esit(can(st, 912), undefined, 'hedef düşmeli'); esit(can(st, 911), 190, 'hedef düşünce en öndeki vurulur'); esit(st.hedef, null, 'düşen hedef silinir');
    esit((await ic()).dusman.join(), st.dusmanlar.map((d) => d.id).join(), 'düşen düşman sahneden çıkar');
    // görünmez hayalet hedefken oklar öndekine
    await yaz(tek([G(921, 'goblin', 600, 200), G(922, 'hayalet', 800, 200, ', gorunmez: true')], 'st.hedef = 922;')); st = await seri(['5', 'M', 'M']); esit([can(st, 921), can(st, 922)].join(), '195,200', 'görünmez hedefe ok gitmez');

    // 🪜 + 🎯 havadaki şey
    await yaz(tek([G(931, 'merdiven', 365, 300), G(932, 'sapanci', 700, 300, ', sayac: 1')])); st = await seri(['5', '5', '5']); await p.waitForTimeout(1500); b = await ic();
    esit(b.merdiven, true, 'merdiven kurulmalı'); esit(b.mermi, 'domates', 'havada domates'); dogrula(/8\+ ile vur/.test(await p.locator('#kale-mermi').textContent()), 'havadaki şeyin yazısı');
    const g = await p.evaluate(() => { const a = document.querySelector('#kale-d931 .kale-bar3').getBoundingClientRect(), d = document.getElementById('km-oyun-dok').getBoundingClientRect(); return { a: a.left, d: d.right }; }); dogrula(g.a > g.d, 'tırmanan ork skor panelinin arkasında: ' + JSON.stringify(g));
    st = await seri(['9', 'M', 'M']); esit((await ic()).mermi, st.mermi ? st.mermi.tur : null, 'vurulan şey sahneden kalkar');

    // 💥 Kale Topu: salon sayar
    const sinir = await p.evaluate(() => Math.max(8, Math.round(_kmOyunRosterCache.length * 1.3)));
    await yaz(tek([G(941, 'golem', 600, 400), G(942, 'ork', 800, 200)], `st.sari = ${sinir - 1};`)); await at(['9', 'M', 'M']);
    await p.waitForFunction(() => /^3/.test(document.getElementById('kale-dev').textContent), null, { timeout: 8000 }); await p.waitForFunction(() => /^1/.test(document.getElementById('kale-dev').textContent), null, { timeout: 8000 }); await p.waitForFunction(() => /ATEŞ/.test(document.getElementById('kale-dev').textContent), null, { timeout: 8000 });
    await p.waitForFunction(() => !_kmOyunKilit, null, { timeout: 15000 }); await p.waitForTimeout(900); st = await oku(); esit(can(st, 942), 150, 'top arkadakine dörtte bir vurmalı');

    // geri al → sahne = durum
    await yaz(tek([G(951, 'goblin', 600, 12), G(952, 'ork', 800, 200)])); st = await seri(['9', '5', '5']); esit(can(st, 951), undefined, 'goblin düşmeli');
    await p.evaluate(() => { try { kmOyunSonGirisiGeriAl(); } catch (e) {} }); await p.waitForTimeout(600); await p.evaluate(() => { const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') onayOnayla(); }); await p.waitForTimeout(1200);
    esit((await ic()).dusman.join(), (await oku()).dusmanlar.map((d) => d.id).join(), 'geri al sonrası sahne = durum'); esit(can(await oku(), 951), 12, 'geri al goblini getirir');

    // tören → sıradaki bölge; aynı bölgede sahne yeniden kurulmaz
    await p.evaluate(() => { window.__tuval = document.querySelector('#kale-k3 canvas'); kaleSahneKur(); }); esit(await p.evaluate(() => window.__tuval === document.querySelector('#kale-k3 canvas')), true, 'aynı bölgede tuval korunmalı');
    await yaz(tek([G(961, 'goblin', 700, 2)], 'st.dalga = 2; st.altin = 0;')); await at(['5', '5', '5']);
    await p.waitForFunction(() => _kl3Ic() && _kl3Ic().no === 2, null, { timeout: 25000 }); esit(await p.evaluate(() => document.querySelectorAll('#kale-k3 canvas').length), 1, 'tek tuval');
    // tanıtım kartı ile atölye üst üste binmez
    await p.waitForFunction(() => document.getElementById('kale-dev').classList.contains('goster'), null, { timeout: 8000 }); esit(await p.evaluate(() => document.getElementById('kale-atolye').classList.contains('goster')), false, 'kart varken atölye kapalı'); await p.waitForFunction(() => document.getElementById('kale-atolye').classList.contains('goster'), null, { timeout: 20000 });
    // bütün bölgeler + 😈 gece hatasız kurulur, bütün düşmanlar çizilir
    for (const d of [1, 4, 5, 6, 7, 8, 9]) { await yaz(`st.dalga = ${d}; st.mermi = null; st.dusmanlar = ${JSON.stringify(['goblin', 'yarasa', 'ork', 'golem', 'zirhli', 'kalkanci', 'yavruejder', 'balcik', 'minibalcik', 'hayalet', 'saman', 'sapanci', 'merdiven', 'ejderha'])}.map((t, i) => ({ id: 970 + i, tip: t, can: 9, max: 9, evre: ${d > 6 ? 3 : 2}, x: 480 + i * 40, y: 486, renk: ${d % 4}, vuran: [] }));`); esit((await ic()).dusman.length, 14, 'bölge ' + d + ' düşmanları'); }
    await p.evaluate(() => { const h = kmOyunAyarHam(); h.kaleMod = 3; kmOyunAyarKaydet(h); }); await p.waitForFunction(() => document.querySelector('#kale-svg.kale-gece'), null, { timeout: 10000 });

    // telefon + sade görünüm ve geri
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(900); dogrula(await p.evaluate(() => document.documentElement.scrollWidth <= 391), '390 px yatay taşma'); await p.setViewportSize({ width: 1366, height: 768 });
    await p.click('#kale-daha-btn'); await p.click('#kale-sade-btn'); await p.waitForSelector('#kale-ark', { timeout: 10000 }); esit(await ic(), null, 'sade görünümde 3B kapanır');
    const id = (await oku()).dusmanlar[1].id; await p.evaluate((id) => document.getElementById('kale-d' + id).querySelector('.kale-govde').dispatchEvent(new MouseEvent('click', { bubbles: true })), id); esit((await oku()).hedef, id, 'sade görünümde de hedef seçilir');
    await p.click('#kale-daha-btn'); await p.click('#kale-sade-btn'); await p.waitForSelector('#kale-svg.kale-3b', { state: 'attached', timeout: 20000 });
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log('3B sahne = durum · hedef seçme · top sayımı · merdiven · havadaki şey · geri al · 9 bölge · 14 düşman · gece · sade görünüm');
  } finally {
    if (yedek) await p.evaluate((y) => { localStorage.removeItem('dag_kale_2b'); const k = 'dag_km_kale_' + (_kmAktifKonum || 'varsayilan'); localStorage.setItem(k, y.kale || '{}'); if (y.ayar) localStorage.setItem('dag_km_oyun_ayar', y.ayar); else localStorage.removeItem('dag_km_oyun_ayar'); }, yedek).catch(() => {});
    await ctx.close();
  }
}
