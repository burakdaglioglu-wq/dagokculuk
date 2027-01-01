// 🔒 Aidat kilidini Face ID / parmak izi ve 9 noktalı desenle açma (v681), DAĞ + Milo. Gerçek sunucu + sanal parmak izi okuyucu (CDP).
// PIN'le aç → ayar → Face ID ekle, desen belirle → kilitle → ikisiyle de aç → 5 yanlış desen kapatır → PIN yeniden açar → yetki sınırları.
import { sayfaAc, uygulamaAc, yoneticiAc, api, miloApi, dogrula, esit, benzersiz, yataydaTasmaYok, B } from '../yardimci.mjs';

const PIN = '739164', DESEN = '1596324', H = B.replace('127.0.0.1', 'localhost');
export default async function ({ log }) {
  for (const K of ['dag', 'milo']) {
    const milo = K === 'milo', onek = milo ? '/api/milo/giris' : '/api/giris', yon = milo ? miloApi : api, yk = (y) => (milo ? '' : '/api') + '/giris' + y, ad = benzersiz('E2E Kilit ');
    const ham = async (y, m = 'GET', g, t) => { const r = await fetch(B + onek + y, { method: m, headers: { 'content-type': 'application/json', ...(t ? { 'X-Dagsk-Oturum': t } : {}) }, body: g === undefined ? undefined : JSON.stringify(g) }); return { s: r.status, d: await r.json().catch(() => ({})) }; };
    const ek = await yon(yk('/yonetim/kullanici'), { method: 'POST', body: JSON.stringify({ ad, rol: 'yonetici', pin: PIN }) }); esit(ek.s, 200, K + ' kullanıcı ' + JSON.stringify(ek.d));
    const id = (await ham('/durum')).d.kullanicilar.find((k) => k.ad === ad).id;
    try {
      const g = await ham('/giris', 'POST', { kullaniciId: id, pin: PIN, hatirla: true }); esit(g.s, 200, K + ' giriş'); const tok = g.d.token;
      // sunucu sınırları
      for (const [y, m, b] of [['/aidat-yontem', 'GET'], ['/aidat-desen', 'POST', { desen: DESEN }], ['/aidat-desen', 'PUT', { desen: DESEN }], ['/aidat-pk/baslat', 'POST', {}]]) esit((await ham(y, m, b)).s, 401, K + ' oturumsuz ' + y);
      esit((await ham('/aidat-desen', 'PUT', { desen: DESEN }, tok)).s, 403, 'izinsiz desen kuruldu'); esit((await ham('/aidat-desen', 'PUT', { desen: DESEN, izin: 'uydurma' }, tok)).s, 403, 'uydurma izin');
      const izin = (await ham('/aidat-dogrula', 'POST', { pin: PIN }, tok)).d.izin; dogrula(izin, 'PIN izin vermedi');
      for (const d of ['12369', '1235789', '11223344', '9875321', 'abcdef']) esit((await ham('/aidat-desen', 'PUT', { desen: d, izin }, tok)).s, 400, 'zayıf desen ' + d);
      // tarayıcı
      const { ctx, p, hatalar } = await sayfaAc({ girisli: false, genislik: 390, yukseklik: 780 });
      try {
        await ctx.addInitScript(([k, t]) => { try { localStorage.setItem(k, t); localStorage.setItem('milo_kagit_aktarim_2026_10', '1'); } catch (e) {} }, [milo ? 'milo_oturum' : 'dag_oturum', tok]);
        await p.route('**' + onek + '/ben', async (r) => { const y = await r.fetch(); const d = await y.json(); d.pinDegistir = false; await r.fulfill({ response: y, json: d }); });
        const c = await ctx.newCDPSession(p); await c.send('WebAuthn.enable'); const { authenticatorId } = await c.send('WebAuthn.addVirtualAuthenticator', { options: { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } });
        if (milo) { await p.goto(H + '/milo/'); await p.waitForFunction(() => typeof miloUygulamayaGir === 'function' && typeof akKur === 'function'); await p.evaluate(() => miloAntrenorGirisAc()); await p.waitForFunction(() => miloOturum && miloOturumAcik, null, { timeout: 20000 }); }
        else { await uygulamaAc(p); await p.waitForFunction(() => typeof yoneticiSekme === 'function' && _oturum, null, { timeout: 40000 }); await p.evaluate(() => { _yonYetkiSon = Date.now(); girisBasarili('yonetici'); }); await p.waitForFunction(() => document.body.classList.contains('yon-acik')); }
        const kilitle = () => p.evaluate((m) => { if (m) { miloSekme('genel'); miloAidatAcik = false; miloSekme('aidat'); } else { yoneticiSekme('panel'); _aidatKilitAcikMi = false; yoneticiSekme('aidat'); } }, milo), acik = () => p.evaluate((m) => (m ? miloAidatAcik : _aidatKilitAcikMi) && !document.getElementById('ak'), milo), bekle = () => p.waitForFunction((m) => (m ? miloAidatAcik : _aidatKilitAcikMi) && !document.getElementById('ak'), milo, { timeout: 15000 });
        const pinle = async () => { if (milo) { await p.fill('#milo-aidat-kilit-pin', PIN); await p.press('#milo-aidat-kilit-pin', 'Enter'); } else { for (const r of PIN) await p.locator('.akl-tus', { hasText: new RegExp('^' + r + '$') }).click(); await p.locator('.akl-tus.tamam').click(); } };
        const ciz = async (d, sec = '[data-ak-desen]') => { const b = await p.locator(sec).boundingBox(), n = (x) => [b.x + ((x - 1) % 3 + 0.5) * b.width / 3, b.y + (Math.floor((x - 1) / 3) + 0.5) * b.height / 3]; await p.mouse.move(...n(+d[0])); await p.mouse.down(); for (const x of d.slice(1)) await p.mouse.move(...n(+x), { steps: 3 }); await p.mouse.up(); };
        const cek = async (n) => { if (process.env.E2E_EKRAN) { await p.waitForTimeout(350); await p.screenshot({ path: `${process.env.E2E_EKRAN}-${K}-${n}.png` }); } };
        await kilitle(); await p.waitForSelector('#ak[data-mod="pin"]'); await cek('1-pin'); await pinle(); await p.waitForSelector('.ak-pen'); await cek('2-ayar'); // ilk PIN'den sonra ayar kendiliğinden gelir
        await p.locator('[data-ak="yuzekle"]').click(); await p.waitForSelector('.ak-pen .ak-ok', { timeout: 15000 });
        const kim = (await c.send('WebAuthn.getCredentials', { authenticatorId })).credentials; esit(Buffer.from(kim[0].userHandle, 'base64').toString(), (milo ? 'milo-u' : 'u') + id, 'DAĞ ve Milo kimliği ayrı');
        await p.locator('[data-ak="desenkur"]').click(); dogrula((await p.locator('.ak-kur [data-ak-desen]').boundingBox()).width > 200, 'kurulum alanı küçük'); await ciz('12369', '.ak-kur [data-ak-desen]'); dogrula(/Çok kısa/.test(await p.innerText('.ak-pen [data-ak-m]')), 'kısa desen'); await ciz(DESEN, '.ak-kur [data-ak-desen]'); await cek('3-kur'); await ciz('1596321'.slice(0, 6) + '8', '.ak-kur [data-ak-desen]'); dogrula(/aynı değil/.test(await p.innerText('.ak-pen [data-ak-m]')), 'farklı tekrar');
        await ciz(DESEN, '.ak-kur [data-ak-desen]'); await ciz(DESEN, '.ak-kur [data-ak-desen]'); await p.waitForSelector('[data-ak="desensil"]'); await p.locator('[data-ak="bitti"]').click(); dogrula(await acik(), 'kilit açık kalmalı');
        // Face ID düğmesi; kimlik doğrulanmazsa açılmaz
        await c.send('WebAuthn.setUserVerified', { authenticatorId, isUserVerified: false }); await kilitle(); await p.waitForSelector('#ak[data-mod="hizli"] [data-ak="yuz"]'); await p.waitForTimeout(700); await cek('4-hizli'); dogrula(await yataydaTasmaYok(p) && !(await acik()), 'doğrulanmadan açıldı');
        await p.waitForFunction(() => !AK.mesgul); await c.send('WebAuthn.setUserVerified', { authenticatorId, isUserVerified: true }); if (!(await acik())) await p.locator('#ak [data-ak="yuz"]').click(); await bekle();
        // dokunuşla gelince kendiliğinden sorulur
        await p.evaluate(() => { document.addEventListener('click', () => window.__kilitle(), { once: true }); }); await p.evaluate((m) => { window.__kilitle = () => { if (m) { miloSekme('genel'); miloAidatAcik = false; miloSekme('aidat'); } else { yoneticiSekme('panel'); _aidatKilitAcikMi = false; yoneticiSekme('aidat'); } }; }, milo); await p.mouse.click(195, 5); await bekle();
        // desen: çizgi görünmez, doğruysa açar
        await c.send('WebAuthn.setUserVerified', { authenticatorId, isUserVerified: false }); await p.evaluate(() => { akYerel({ id: null }); }); await kilitle(); await p.waitForSelector('#ak [data-ak-desen]'); await p.waitForTimeout(300);
        await ciz(DESEN); await bekle(); await kilitle(); await p.waitForSelector('#ak [data-ak-desen]'); await p.waitForTimeout(300);
        for (let i = 1; i <= 4; i++) { await ciz('1478965'); await p.waitForFunction((n) => document.querySelector('#ak [data-ak-m]').textContent.includes(n + ' hakkın'), 5 - i); } esit(await p.evaluate(() => document.querySelector('#ak polyline').getAttribute('points') + document.querySelectorAll('#ak .ak-desen .dolu').length), '0', 'kilitte çizgi göründü');
        await ciz('1478965'); await p.waitForFunction(() => !document.querySelector('#ak [data-ak-desen]')); esit((await ham('/aidat-desen', 'POST', { desen: DESEN }, tok)).s, 423, 'kapanan desen çalıştı');
        await p.locator('#ak .ak-pinle').click(); await cek('5-yedek'); await pinle(); await bekle(); esit((await ham('/aidat-desen', 'POST', { desen: DESEN }, tok)).s, 200, 'PIN sonrası desen');
        // aynı anda çok deneme sınırı aşamaz
        const cok = await Promise.all(Array.from({ length: 12 }, () => ham('/aidat-desen', 'POST', { desen: '147896' }, tok))); esit(cok.filter((x) => x.s === 401).length, 4, 'yarışan denemeler'); esit((await ham('/aidat-dogrula', 'POST', { pin: PIN }, tok)).s, 200, 'PIN etkilenmemeli');
        // PIN değişince desen ve Face ID izni düşer
        esit((await ham('/pin-degistir', 'POST', { mevcutPin: PIN, yeniPin: '846271' }, tok)).s, 200, 'PIN değişimi'); esit(JSON.stringify((await ham('/aidat-yontem', 'GET', undefined, tok)).d), '{"desen":false,"desenKapali":false,"pk":[]}', 'PIN değişince silinmeli');
        esit(hatalar.length, 0, K + ' sayfa hatası: ' + hatalar.join(' | ')); log(K + ': PIN, Face ID, desen, sınırlar');
      } finally { await ctx.close(); }
    } finally { await yon(yk('/yonetim/kullanici/' + id), { method: 'PUT', body: JSON.stringify({ aktif: false }) }).catch(() => {}); }
  }
}
