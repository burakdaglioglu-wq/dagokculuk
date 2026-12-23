// 🎭 v627/v628: karakter seçimi BÜTÜN görünür oyunlarda — Skor Gir kutusundaki düğme → sınıf listesi → seç → listeye dön.
// Her oyunda: düğme görünür, sıradaki çocuğun karakterini gösterir, seçim kaydolur; 3B oyunlarda sahne baştan kurulmaz.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';
export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 }); let y = null;
  const O = 'tests/e2e/_cikti/265-', AN = ['dag_km_oyun_hayvan_', 'dag_km_oyun_hayvan_elle_', 'dag_km_blokkh_', 'dag_km_arena_karakter_'];
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
    y = await p.evaluate((AN) => ({ l: JSON.stringify(_kmListe), k: AN.map((a) => a + (_kmAktifKonum || 'varsayilan')).map((a) => [a, localStorage.getItem(a)]) }), AN);
    const oyunlar = await p.evaluate(() => { const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); })); _kmListe = t.slice(0, 5); kmOyunListeDegisti(); const r = Object.keys(KM_OYUN_TEMALAR).filter(kmOyunGorunurMu); r.forEach((x) => localStorage.setItem('dag_km_kural_' + x, bugunISO())); return r; });
    if (process.env.OYUN) oyunlar.splice(0, oyunlar.length, ...process.env.OYUN.split(','));
    const sorun = []; let no = 1;
    for (const t of oyunlar) {
      try {
        const once = hatalar.length; await p.evaluate((t) => { kmOyunKarakterListeKapat(); kmOyunKarakterSecKapat(); kmOyunTemaSec(t); }, t); await p.waitForTimeout(3500);
        await p.evaluate(() => { const c = document.querySelector('#km-oyun-panel-' + _kmOyunAktifTema + ' canvas'); window.__tv = c; if (document.getElementById('cn-pen')) document.getElementById('cn-pen').remove(); });
        if (t === 'yanardag') for (let k = 0; k < 3; k++) { const b = p.locator('#yng-perde .yng-b').first(); if (await b.isVisible()) { await b.click(); await p.waitForTimeout(900); } } // bitiş + ada tanıtım pencereleri
        if (!(await p.locator('#km-oyun-dok-kar').isVisible())) { await p.screenshot({ path: O + t + '.png' }); sorun.push(t + ': düğme yok'); continue; }
        await p.locator('#km-oyun-dok-kar').click({ timeout: 4000 }); const n = await p.locator('#km-kl [data-kl]').count(); if (n < 4) sorun.push(t + ': liste ' + n);
        if (['saha', 'blok', 'arena', 'yukselis'].includes(t)) await p.screenshot({ path: O + t + '-liste.png' });
        const i = await p.evaluate(() => _kmOyunAktifIndex); await p.locator('#km-kl [data-kl="' + i + '"]').click({ timeout: 4000 });
        no = no % 9 + 1; const ozel = ['blok', 'arena', 'yukselis'].includes(t);
        if (ozel) await p.locator('#km-oyun-karakter-modal .km-oyun-karakter-sec:not(.secili)').nth(3).click({ timeout: 4000 }); else await p.locator('#km-oyun-karakter-modal .km-oyun-karakter-sec[onclick$=", ' + no + ')"]').click({ timeout: 4000 });
        await p.waitForTimeout(900);
        const r = await p.evaluate((i) => { const s = _kmOyunRosterCache[i], b = document.getElementById('km-oyun-dok-kar'); return { no: kmOyunHayvanKarakterAta(s), src: kmOyunKarakterBilgi(kmOyunHayvanKarakterAta(s)).src, dok: b.innerHTML, liste: !!document.getElementById('km-kl'), ayni: !window.__tv || window.__tv.isConnected, u3: kmOyun3BMi(_kmOyunAktifTema) }; }, i);
        if (!ozel && r.no !== no) sorun.push(t + ': kayıt ' + r.no + '≠' + no); if (!ozel && !r.dok.includes(r.src)) sorun.push(t + ': düğmede görünmüyor'); if (!r.liste) sorun.push(t + ': listeye dönmedi'); if (r.u3 && !r.ayni) sorun.push(t + ': sahne baştan kuruldu');
        await p.locator('#km-kl .km-oyun-karakter-baslik button').click({ timeout: 4000 }); await p.waitForTimeout(500); await p.screenshot({ path: O + t + '.png' });
        hatalar.slice(once).filter((h) => !/favicon|Failed to load resource/.test(h)).forEach((h) => sorun.push(t + ': ' + h.slice(0, 160)));
      } catch (e) { sorun.push(t + ': ' + String(e.message).split('\n')[0].slice(0, 160)); await p.screenshot({ path: O + t + '-hata.png' }); }
    }
    dogrula(process.env.OYUN || oyunlar.length > 25, 'oyun sayısı ' + oyunlar.length); esit(sorun.join('\n'), '', oyunlar.length + ' oyun');
    // fotoğraf kuralı: seçilmemişse fotoğraf kalır, elle seçilince karakter
    esit(await p.evaluate(() => { const s = { g: 'x', ad: 'y', foto: '/f.jpg', kisa: 'Y' }, a = kmOyunKarakterYuz(s); const an = kmOyunKarakterElleAnahtari(), m = kmOyunKarakterElleOku(); m['x|y'] = 1; localStorage.setItem(an, JSON.stringify(m)); return (_kmOyunAktifTema = 'kale', a) + '|' + !!kmOyunKarakterYuz(s); }), '|true', 'fotoğraf kuralı');
    // telefon + tam ekran benzeri dar ekran
    await p.evaluate(() => kmOyunTemaSec('kup')); await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(2500); await p.screenshot({ path: O + 'tel.png' });
    await p.locator('#km-oyun-dok-kar').click(); await p.waitForTimeout(400); await p.screenshot({ path: O + 'tel-liste.png' });
    log(oyunlar.length + ' oyun · düğme · liste · seçim · geri dönüş · 390 px');
  } finally {
    try { if (y) await p.evaluate((y) => { y.k.forEach(([a, v]) => { if (v == null) localStorage.removeItem(a); else localStorage.setItem(a, v); }); _kmListe = JSON.parse(y.l); kmOyunListeDegisti(); }, y); } catch (e) {}
    await ctx.close();
  }
}
